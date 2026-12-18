// desertcut: renders the desert reel from an editable timeline (timeline.json).
// FFmpeg decodes every source and encodes the result; this program does the edit itself:
// beat-locked shot timing, framing/push keyframes with pinned points, silhouette fills,
// window portals, iris masks, punch-ins, the colour grade, grain and the final mux.
//
// usage: desertcut <timeline.json> <media_root> <out_dir> [draft|final]
#include <nlohmann/json.hpp>
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <fstream>
#include <iostream>
#include <memory>
#include <sstream>
#include <string>
#include <vector>

using json = nlohmann::json;
using std::string;
using std::vector;

static int W = 1080, H = 1920, FPS = 30;
static string ROOT;

static string sh_quote(const string& s) {
  string o = "'";
  for (char c : s) { if (c == '\'') o += "'\\''"; else o += c; }
  return o + "'";
}
static string run_capture(const string& cmd) {
  string out; FILE* p = popen(cmd.c_str(), "r"); if (!p) return out;
  char buf[4096]; size_t n;
  while ((n = fread(buf, 1, sizeof buf, p)) > 0) out.append(buf, n);
  pclose(p); return out;
}
static double clamp01(double x) { return x < 0 ? 0 : (x > 1 ? 1 : x); }
static double smooth(double x) { x = clamp01(x); return x * x * (3 - 2 * x); }
static double ease(double x, const string& e) {
  x = clamp01(x);
  if (e == "lin") return x;
  if (e == "out") return 1 - (1 - x) * (1 - x) * (1 - x);
  if (e == "in") return x * x * x;
  return smooth(x);
}

// ---------- probing ----------
struct Probe { int w = 0, h = 0; string transfer; bool video = false; };
static Probe probe(const string& path) {
  Probe p;
  string o = run_capture("ffprobe -v error -select_streams v:0 -show_entries stream=width,height,color_transfer,codec_type:stream_side_data=rotation -of default=nw=1 " + sh_quote(path));
  std::istringstream is(o); string line; int rot = 0;
  while (std::getline(is, line)) {
    auto eq = line.find('='); if (eq == string::npos) continue;
    string k = line.substr(0, eq), v = line.substr(eq + 1);
    if (k == "width") p.w = atoi(v.c_str());
    else if (k == "height") p.h = atoi(v.c_str());
    else if (k == "color_transfer") p.transfer = v;
    else if (k == "rotation") rot = atoi(v.c_str());
  }
  if (std::abs(rot) == 90 || std::abs(rot) == 270) std::swap(p.w, p.h);
  string ext = path.substr(path.find_last_of('.') + 1);
  for (auto& c : ext) c = tolower(c);
  p.video = (ext == "mov" || ext == "mp4" || ext == "m4v");
  return p;
}

// ---------- a decoded source (video stream or still) ----------
struct Source {
  string path; Probe pr; int sw = 0, sh = 0; bool video = false;
  FILE* pipe = nullptr; vector<uint8_t> frame; long framesRead = 0; bool eof = false;
  double in = 0, speed = 1, need = 0;
  ~Source() { if (pipe) pclose(pipe); }
  // zmax: the largest zoom this source is shown at, so stills decode at just enough resolution
  void open(const string& rel, double in_, double speed_, double dur, double zmax) {
    path = ROOT + "/" + rel; pr = probe(path); video = pr.video; in = in_; speed = speed_;
    if (pr.w <= 0) { std::cerr << "cannot read " << path << "\n"; exit(2); }
    double cover = std::max((double)W / pr.w, (double)H / pr.h);
    double f = std::min(1.0, cover * zmax * 1.05);
    if (video) f = std::min(1.0, std::max(f, cover));
    sw = std::max(2, (int)std::lround(pr.w * f / 2) * 2); sh = std::max(2, (int)std::lround(pr.h * f / 2) * 2);
    frame.assign((size_t)sw * sh * 3, 0);
    string vf;
    if (pr.transfer == "arib-std-b67" || pr.transfer == "smpte2084")
      vf += "zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=mobius:param=0.35:desat=0,zscale=t=bt709:m=bt709:r=tv,";
    if (video) {
      need = dur * speed + 0.5;
      char b[512];
      snprintf(b, sizeof b, "setpts=(PTS-STARTPTS)/%.6f,fps=%d,", speed, FPS);
      vf += b;
    }
    char sc[128]; snprintf(sc, sizeof sc, "scale=%d:%d:flags=lanczos,format=rgb24", sw, sh); vf += sc;
    string cmd = "ffmpeg -nostdin -v fatal ";
    if (video) { char b[64]; snprintf(b, sizeof b, "-ss %.4f -t %.4f ", in, need); cmd += b; }
    cmd += "-i " + sh_quote(path) + " -vf " + sh_quote(vf) + (video ? "" : " -frames:v 1") + " -f rawvideo -pix_fmt rgb24 -";
    pipe = popen(cmd.c_str(), "r");
    if (!video) { readOne(); pclose(pipe); pipe = nullptr; }
  }
  bool readOne() {
    if (!pipe || eof) return false;
    size_t want = frame.size(), got = 0;
    vector<uint8_t> tmp(want);
    while (got < want) { size_t n = fread(tmp.data() + got, 1, want - got, pipe); if (n == 0) break; got += n; }
    if (got < want) { eof = true; return false; }
    frame.swap(tmp); framesRead++; return true;
  }
  const uint8_t* at(long idx) {  // frame idx of this shot's local timeline (holds the last frame at EOF)
    if (!video) return frame.data();
    while (framesRead <= idx && !eof) readOne();
    return frame.data();
  }
};

// ---------- framing ----------
struct View { double z = 1, cx = 0.5, cy = 0.5, rot = 0; };
// A keyframe is {"z":1.1,"c":[cx,cy]} (centre in source, 0..1) or {"z":1.1,"pin":[sx,sy],"at":[ox,oy]}
// which places source point (sx,sy) at output point (ox,oy).
static View key_view(const json& k, int pw, int ph) {
  View v; v.z = k.value("z", 1.0); v.rot = k.value("rot", 0.0);
  double cover = std::max((double)W / pw, (double)H / ph), s = cover * v.z;
  if (k.contains("pin")) {
    double sx = k["pin"][0], sy = k["pin"][1], ox = k["at"][0], oy = k["at"][1];
    v.cx = (sx * pw - (ox - 0.5) * W / s) / pw;
    v.cy = (sy * ph - (oy - 0.5) * H / s) / ph;
  } else if (k.contains("c")) { v.cx = k["c"][0]; v.cy = k["c"][1]; }
  if (k.value("clamp", true)) {  // keep the frame inside the picture
    double hw = 0.5 * W / s / pw, hh = 0.5 * H / s / ph;
    v.cx = std::min(std::max(v.cx, hw), 1 - hw); v.cy = std::min(std::max(v.cy, hh), 1 - hh);
  }
  return v;
}
static View lerp_view(const View& a, const View& b, double u) {
  View v; v.z = a.z * std::pow(b.z / a.z, u); v.cx = a.cx + (b.cx - a.cx) * u; v.cy = a.cy + (b.cy - a.cy) * u; v.rot = a.rot + (b.rot - a.rot) * u; return v;
}

// A layer is a source plus how it is framed over a shot.
struct Layer {
  std::unique_ptr<Source> src; json from, to; string ease = "io";
  View a, b;
  void open(const json& j, double dur, int* /*unused*/ = nullptr) {
    from = j.value("from", json::object()); to = j.value("to", from); ease = j.value("ease", "io");
    double zmax = std::max(from.value("z", 1.0), to.value("z", 1.0));
    if (j.contains("punch")) zmax *= 1 + (double)j["punch"].value("amt", 0.1);
    src = std::make_unique<Source>();
    src->open(j["src"], j.value("in", 0.0), j.value("speed", 1.0), dur, zmax);
    a = key_view(from, src->pr.w, src->pr.h); b = key_view(to, src->pr.w, src->pr.h);
  }
};

// ---------- grade ----------
struct Grade {
  double exposure = 1, temp = 0, tint = 0, sat = 1, skyDesat = 0, contrast = 1, lift = 0.01;
  double shR = 0, shG = 0, shB = 0, shAmt = 0, hiR = 0, hiG = 0, hiB = 0, hiAmt = 0;
  double grain = 0, vignette = 0, shoulder = 0.8;
  void load(const json& j) {
    exposure = j.value("exposure", exposure); temp = j.value("temp", temp); tint = j.value("tint", tint);
    sat = j.value("sat", sat); skyDesat = j.value("sky_desat", skyDesat); contrast = j.value("contrast", contrast);
    lift = j.value("lift", lift); grain = j.value("grain", grain); vignette = j.value("vignette", vignette);
    shoulder = j.value("shoulder", shoulder);
    if (j.contains("shadow")) { auto s = j["shadow"]; shR = s[0]; shG = s[1]; shB = s[2]; shAmt = s[3]; }
    if (j.contains("highlight")) { auto s = j["highlight"]; hiR = s[0]; hiG = s[1]; hiB = s[2]; hiAmt = s[3]; }
  }
};
static inline double shoulderf(double x, double k) {
  if (x <= k) return x;
  return k + (1 - k) * (1 - std::exp(-(x - k) / (1 - k)));
}
static inline void grade_px(const Grade& g, double& r, double& gg, double& b) {
  r *= g.exposure * (1 + 0.06 * g.temp); gg *= g.exposure * (1 + 0.03 * g.tint); b *= g.exposure * (1 - 0.06 * g.temp);
  double L = 0.2126 * r + 0.7152 * gg + 0.0722 * b;
  double blue = clamp01((b - std::max(r, gg)) * 3.0);
  double s = g.sat * (1 - g.skyDesat * blue);
  r = L + (r - L) * s; gg = L + (gg - L) * s; b = L + (b - L) * s;
  double sh = (1 - clamp01(L)); sh *= sh; double hi = clamp01(L); hi *= hi;
  r += g.shR * g.shAmt * sh + g.hiR * g.hiAmt * hi;
  gg += g.shG * g.shAmt * sh + g.hiG * g.hiAmt * hi;
  b += g.shB * g.shAmt * sh + g.hiB * g.hiAmt * hi;
  r = 0.5 + (r - 0.5) * g.contrast; gg = 0.5 + (gg - 0.5) * g.contrast; b = 0.5 + (b - 0.5) * g.contrast;
  r = shoulderf(std::max(0.0, r), g.shoulder); gg = shoulderf(std::max(0.0, gg), g.shoulder); b = shoulderf(std::max(0.0, b), g.shoulder);
  r = g.lift + r * (1 - g.lift); gg = g.lift + gg * (1 - g.lift); b = g.lift + b * (1 - g.lift);
}

// ---------- sampling ----------
static inline void sample(const uint8_t* f, int sw, int sh, double x, double y, double& r, double& g, double& b) {
  x = std::min(std::max(x, 0.0), sw - 1.001); y = std::min(std::max(y, 0.0), sh - 1.001);
  int x0 = (int)x, y0 = (int)y; double fx = x - x0, fy = y - y0;
  const uint8_t* p = f + ((size_t)y0 * sw + x0) * 3; const uint8_t* q = p + (size_t)sw * 3;
  double w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
  r = (p[0] * w00 + p[3] * w10 + q[0] * w01 + q[3] * w11) / 255.0;
  g = (p[1] * w00 + p[4] * w10 + q[1] * w01 + q[4] * w11) / 255.0;
  b = (p[2] * w00 + p[5] * w10 + q[2] * w01 + q[5] * w11) / 255.0;
}
// Per-frame affine: output pixel -> source pixel.
struct Map { double cx, cy, k, cs, sn; int sw, sh; double fx; };
static Map make_map(const Layer& L, double u, double zmul) {
  View v = lerp_view(L.a, L.b, ease(u, L.ease));
  int pw = L.src->pr.w, ph = L.src->pr.h, sw = L.src->sw, sh = L.src->sh;
  double cover = std::max((double)W / pw, (double)H / ph);
  Map m; m.sw = sw; m.sh = sh; m.fx = (double)sw / pw;
  m.k = cover * v.z * zmul / m.fx;                // output px per decoded-source px
  m.cx = v.cx * sw; m.cy = v.cy * sh; m.cs = std::cos(v.rot * M_PI / 180); m.sn = std::sin(v.rot * M_PI / 180);
  return m;
}
static inline void map_px(const Map& m, double x, double y, double& sx, double& sy) {
  double dx = (x - W * 0.5) / m.k, dy = (y - H * 0.5) / m.k;
  sx = m.cx + dx * m.cs - dy * m.sn; sy = m.cy + dx * m.sn + dy * m.cs;
}
static bool in_poly(const vector<std::pair<double, double>>& P, double x, double y) {
  bool c = false;
  for (size_t i = 0, j = P.size() - 1; i < P.size(); j = i++)
    if (((P[i].second > y) != (P[j].second > y)) && (x < (P[j].first - P[i].first) * (y - P[i].second) / (P[j].second - P[i].second) + P[i].first)) c = !c;
  return c;
}
static double poly_edge_dist(const vector<std::pair<double, double>>& P, double x, double y) {
  double best = 1e9;
  for (size_t i = 0, j = P.size() - 1; i < P.size(); j = i++) {
    double ax = P[j].first, ay = P[j].second, bx = P[i].first, by = P[i].second;
    double vx = bx - ax, vy = by - ay, wx = x - ax, wy = y - ay;
    double t = std::max(0.0, std::min(1.0, (vx * wx + vy * wy) / (vx * vx + vy * vy + 1e-12)));
    double dx = ax + t * vx - x, dy = ay + t * vy - y; best = std::min(best, dx * dx + dy * dy);
  }
  return std::sqrt(best);
}
static inline double hash01(uint32_t x) {
  x ^= x >> 16; x *= 0x7feb352d; x ^= x >> 15; x *= 0x846ca68b; x ^= x >> 16; return (x & 0xffffff) / 16777215.0;
}

// ---------- overlays: a layer (or a generated sun/moon disc) shown through a mask ----------
// mask types: sky (blue, bright base pixels), bright, dark (luma), circle (output space), all
struct Overlay {
  json j; std::unique_ptr<Layer> layer; string mask = "all";
  double t0 = 0, t1 = 1e9, ramp = 0.12;
  // per-frame values
  Map m{}; const uint8_t* f = nullptr; double a = 0, cx = 0, cy = 0, r = 0, dcx = 0, dcy = 0, dr = 0;
};
struct Shot {
  json j; double t0 = 0, t1 = 0; string name; bool black = false;
  Layer base; std::unique_ptr<Layer> fill, portal; Grade grade; bool opened = false;
  vector<std::pair<double, double>> poly;
  vector<Overlay> over;
};
static inline void disc_px(const json& d, double x, double y, double cx, double cy, double r, double& R, double& G, double& B, double& A) {
  double dist = std::sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) / r;
  bool moon = d.value("tone", string("sun")) == "moon";
  double c0[3] = {1.0, 0.93, 0.80}, c1[3] = {0.98, 0.66, 0.38};
  if (moon) { c0[0] = 0.93; c0[1] = 0.91; c0[2] = 0.84; c1[0] = 0.70; c1[1] = 0.68; c1[2] = 0.62; }
  double edge = clamp01((1.0 - dist) * r / 2.0);           // anti-aliased rim
  double limb = std::pow(clamp01(dist), 2.2);
  R = c0[0] + (c1[0] - c0[0]) * limb; G = c0[1] + (c1[1] - c0[1]) * limb; B = c0[2] + (c1[2] - c0[2]) * limb;
  double glow = d.value("glow", 0.45) * std::exp(-std::max(0.0, dist - 1.0) * 3.2) * (dist > 1 ? 1 : 0);
  A = std::max(edge, glow);
  if (glow > edge) { R = c1[0] + 0.1; G = c1[1] + 0.12; B = c1[2] + 0.1; }
}

int main(int argc, char** argv) {
  if (argc < 4) { std::cerr << "usage: desertcut timeline.json media_root out_dir [draft|final]\n"; return 1; }
  json T; { std::ifstream f(argv[1]); f >> T; }
  ROOT = argv[2]; string out = argv[3]; string q = argc > 4 ? argv[4] : "final";
  FPS = T.value("fps", 30);
  W = T.value("w", 1080); H = T.value("h", 1920);
  if (q == "draft") { W /= 2; H /= 2; }
  vector<double> beats = T.value("beats", vector<double>{});
  double total = T["dur"];
  Grade G; G.load(T.value("grade", json::object()));

  vector<Shot> shots;
  for (auto& sj : T["shots"]) {
    Shot s; s.j = sj; s.name = sj.value("name", sj.value("src", string("black")));
    s.t0 = sj.contains("b") ? beats.at((int)sj["b"]) : (double)sj.value("t", 0.0);
    s.black = !sj.contains("src");
    shots.push_back(std::move(s));
  }
  for (size_t i = 0; i < shots.size(); i++) shots[i].t1 = i + 1 < shots.size() ? shots[i + 1].t0 : total;

  string vid = out + "/" + (q == "draft" ? "draft.mp4" : "desert-reel-master.mp4");
  json M = T["music"];
  char enc[4096];
  double fo = M.value("fade_out", 0.6);
  string titles;
  for (auto& t : T.value("titles", json::array())) {
    char b[1024];
    double fs = (double)t.value("size", 36) * H / 1920.0;
    snprintf(b, sizeof b, ",drawtext=fontfile=%s:text=%s:fontsize=%.1f:fontcolor=white@%.2f:x=(w-text_w)/2:y=h*%.3f:enable='between(t,%.3f,%.3f)':alpha='min(1,min((t-%.3f)/0.25,(%.3f-t)/0.25))'",
             T.value("font", string("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")).c_str(), sh_quote(string(t["text"])).c_str(), fs,
             (double)t.value("opacity", 0.92), (double)t.value("y", 0.85), (double)t["t0"], (double)t["t1"], (double)t["t0"], (double)t["t1"]);
    titles += b;
  }
  snprintf(enc, sizeof enc,
           "ffmpeg -nostdin -v error -y -f rawvideo -pix_fmt rgb24 -s %dx%d -r %d -i - -ss %.3f -t %.3f -i %s "
           "-filter_complex \"[0:v]format=yuv420p%s[v];[1:a]afade=t=in:d=0.03,afade=t=out:st=%.3f:d=%.3f,volume=%.1fdB[a]\" -map \"[v]\" -map \"[a]\" "
           "-c:v libx264 -preset %s -tune film -crf %d -pix_fmt yuv420p -r %d -c:a aac -b:a 192k -ar 48000 -t %.3f -movflags +faststart %s",
           W, H, FPS, (double)M["start"], total, sh_quote(ROOT + "/" + string(M["file"])).c_str(), titles.c_str(), total - fo, fo,
           (double)M.value("gain_db", 0.0), q == "draft" ? "veryfast" : "slow", q == "draft" ? 24 : 20, FPS, total, sh_quote(vid).c_str());
  FILE* E = popen(enc, "w");
  if (!E) { std::cerr << "encoder failed\n"; return 3; }

  long N = std::lround(total * FPS);
  vector<uint8_t> outf((size_t)W * H * 3);
  size_t cur = 0;
  for (long f = 0; f < N; f++) {
    double t = (double)f / FPS;
    while (cur + 1 < shots.size() && t >= shots[cur + 1].t0 - 1e-9) {  // close finished shots
      shots[cur].base.src.reset(); shots[cur].fill.reset(); shots[cur].portal.reset(); cur++;
    }
    Shot& S = shots[cur];
    double dur = S.t1 - S.t0, lt = t - S.t0, u = dur > 0 ? lt / dur : 0;
    long li = std::lround(lt * FPS);
    if (!S.opened) {
      S.opened = true;
      std::cerr << "shot " << cur << " " << S.name << " " << S.t0 << "-" << S.t1 << "\n";
      S.grade = G; S.grade.load(S.j.value("grade", json::object()));
      if (!S.black) S.base.open(S.j, dur);
      if (S.j.contains("fill")) { S.fill = std::make_unique<Layer>(); S.fill->open(S.j["fill"], dur); }
      if (S.j.contains("portal")) {
        S.portal = std::make_unique<Layer>(); S.portal->open(S.j["portal"], dur);
        for (auto& p : S.j["portal"]["poly"]) S.poly.push_back({p[0], p[1]});
      }
      for (auto& oj : S.j.value("over", json::array())) {
        Overlay o; o.j = oj; o.mask = oj.value("mask", json::object()).value("type", string("all"));
        o.t0 = oj.value("t0", 0.0); o.t1 = oj.value("t1", 1e9); o.ramp = oj.value("ramp", 0.12);
        if (oj.contains("layer")) { o.layer = std::make_unique<Layer>(); o.layer->open(oj["layer"], dur); }
        S.over.push_back(std::move(o));
      }
    }
    if (S.black) { std::fill(outf.begin(), outf.end(), 0); fwrite(outf.data(), 1, outf.size(), E); continue; }

    double zmul = 1;
    if (S.j.contains("punch")) { auto& p = S.j["punch"]; zmul = 1 + (double)p.value("amt", 0.1) * std::exp(-lt / (double)p.value("tau", 0.15)); }
    double expo = 1;
    if (S.j.contains("flash")) { auto& p = S.j["flash"]; expo += (double)p.value("amt", 0.5) * std::exp(-lt / (double)p.value("tau", 0.06)); }
    // fades to/from black at shot edges (seconds)
    double fin = S.j.value("fade_in", 0.0), fout = S.j.value("fade_out", 0.0), fade = 1;
    if (fin > 0) fade *= smooth(lt / fin);
    if (fout > 0) fade *= smooth((dur - lt) / fout);

    Map mb = make_map(S.base, u, zmul); const uint8_t* fb = S.base.src->at(li);
    Map mf{}; const uint8_t* ff = nullptr; double fillA = 0, th = 0, soft = 0.06;
    if (S.fill) {
      auto& fj = S.j["fill"];
      mf = make_map(*S.fill, u, zmul); ff = S.fill->src->at(li);
      double a0 = fj.value("t0", 0.0), a1 = fj.value("t1", dur);
      fillA = smooth((lt - a0) / std::max(1e-3, (double)fj.value("ramp", 0.15))) * (1 - smooth((lt - a1) / std::max(1e-3, (double)fj.value("ramp", 0.15))));
      th = fj.value("thresh", 0.2); soft = fj.value("soft", 0.06);
    }
    Map mp{}; const uint8_t* fp = nullptr; double wipe = 0, pfeather = 0.004;
    if (S.portal) {
      auto& pj = S.j["portal"];
      mp = make_map(*S.portal, u, 1.0); fp = S.portal->src->at(li);
      double w0 = pj.value("t0", 0.0), w1 = pj.value("t1", 0.5);
      wipe = ease((lt - w0) / std::max(1e-3, w1 - w0), "io"); pfeather = pj.value("feather", 0.004);
    }
    bool iris = S.j.contains("iris"); double ir = 1e9, icx = 0, icy = 0;
    if (iris) {
      auto& ij = S.j["iris"];
      double i0 = ij.value("t0", 0.0), i1 = ij.value("t1", dur);
      double r = (double)ij["from"] + ((double)ij["to"] - (double)ij["from"]) * ease((lt - i0) / std::max(1e-3, i1 - i0), ij.value("ease", string("io")));
      ir = r * H; icx = (double)ij["c"][0] * W; icy = (double)ij["c"][1] * H;
    }
    for (auto& o : S.over) {
      o.a = smooth((lt - o.t0) / std::max(1e-3, o.ramp)) * (1 - smooth((lt - o.t1) / std::max(1e-3, o.ramp)));
      if (o.layer) { o.m = make_map(*o.layer, u, o.j["layer"].value("zmul", false) ? zmul : 1.0); o.f = o.layer->src->at(li); }
      auto mk = o.j.value("mask", json::object());
      if (o.mask == "circle") {
        double e = ease((lt - (double)mk.value("t0", 0.0)) / std::max(1e-3, (double)mk.value("t1", dur) - (double)mk.value("t0", 0.0)), mk.value("ease", string("in")));
        o.cx = ((double)mk["c"][0] + ((double)mk.value("c1", mk["c"])[0] - (double)mk["c"][0]) * e) * W;
        o.cy = ((double)mk["c"][1] + ((double)mk.value("c1", mk["c"])[1] - (double)mk["c"][1]) * e) * H;
        o.r = ((double)mk["from"] + ((double)mk["to"] - (double)mk["from"]) * e) * H;
      }
      if (o.j.contains("disc")) {
        auto& d = o.j["disc"];
        double e = ease((lt - (double)d.value("t0", 0.0)) / std::max(1e-3, (double)d.value("t1", dur) - (double)d.value("t0", 0.0)), d.value("ease", string("io")));
        auto c0 = d["c"], c1 = d.value("c1", d["c"]);
        o.dcx = ((double)c0[0] + ((double)c1[0] - (double)c0[0]) * e) * W; o.dcy = ((double)c0[1] + ((double)c1[1] - (double)c0[1]) * e) * H;
        o.dr = ((double)d["r"] + ((double)d.value("r1", (double)d["r"]) - (double)d["r"]) * e) * W;
      }
    }
    const Grade& g = S.grade;
    double fexp = expo * fade;
#pragma omp parallel for schedule(static)
    for (int y = 0; y < H; y++) {
      uint8_t* o = outf.data() + (size_t)y * W * 3;
      for (int x = 0; x < W; x++) {
        double sx, sy, r, gg, b;
        map_px(mb, x + 0.5, y + 0.5, sx, sy);
        sample(fb, mb.sw, mb.sh, sx, sy, r, gg, b);
        if (ff && fillA > 0) {
          double L = 0.2126 * r + 0.7152 * gg + 0.0722 * b;
          double a = fillA * clamp01((th + soft - L) / (2 * soft));
          if (a > 0) {
            double fx, fy, r2, g2, b2; map_px(mf, x + 0.5, y + 0.5, fx, fy); sample(ff, mf.sw, mf.sh, fx, fy, r2, g2, b2);
            r += (r2 - r) * a; gg += (g2 - gg) * a; b += (b2 - b) * a;
          }
        }
        if (fp && wipe > 0) {
          double nx = sx / mb.sw, ny = sy / mb.sh;
          if (in_poly(S.poly, nx, ny)) {
            double edge = clamp01(poly_edge_dist(S.poly, nx, ny) / pfeather);
            double wx = clamp01((wipe * 1.3 - (double)x / W) / 0.3);   // soft left-to-right wipe
            double a = edge * wx;
            if (a > 0) {
              double px, py, r2, g2, b2; map_px(mp, x + 0.5, y + 0.5, px, py); sample(fp, mp.sw, mp.sh, px, py, r2, g2, b2);
              r += (r2 - r) * a; gg += (g2 - gg) * a; b += (b2 - b) * a;
            }
          }
        }
        if (!S.over.empty()) {
          double L0 = 0.2126 * r + 0.7152 * gg + 0.0722 * b, ex = b - std::max(r, gg);
          for (auto& o : S.over) {
            if (o.a <= 0) continue;
            auto& mk = o.j["mask"];
            double a = o.a;
            if (o.mask == "sky") {
              double e0 = mk.value("excess", 0.03), so = mk.value("soft", 0.05), lm = mk.value("lmin", 0.28);
              a *= clamp01((ex - e0) / so) * clamp01((L0 - lm) / 0.08);
            } else if (o.mask == "bright") {
              double th = mk.value("thresh", 0.4), so = mk.value("soft", 0.08); a *= clamp01((L0 - th) / so);
            } else if (o.mask == "dark") {
              double th = mk.value("thresh", 0.15), so = mk.value("soft", 0.05); a *= clamp01((th - L0) / so);
            } else if (o.mask == "circle") {
              double dx = x - o.cx, dy = y - o.cy; a *= clamp01((o.r - std::sqrt(dx * dx + dy * dy)) / (2.0 * H / 1920.0) + 0.5);
            }
            if (mk.contains("ymax")) a *= clamp01(((double)mk["ymax"] * H - y) / (8.0 * H / 1920.0));
            if (mk.contains("ymin")) a *= clamp01((y - (double)mk["ymin"] * H) / (8.0 * H / 1920.0));
            if (a <= 0) continue;
            double r2, g2, b2, da = 1;
            if (o.layer) { double px, py; map_px(o.m, x + 0.5, y + 0.5, px, py); sample(o.f, o.m.sw, o.m.sh, px, py, r2, g2, b2); }
            else if (o.j.contains("disc")) { disc_px(o.j["disc"], x + 0.5, y + 0.5, o.dcx, o.dcy, o.dr, r2, g2, b2, da); }
            else { r2 = g2 = b2 = 0; }
            a *= da;
            if (a > 0) { r += (r2 - r) * a; gg += (g2 - gg) * a; b += (b2 - b) * a; }
          }
        }
        Grade gx = g; gx.exposure *= fexp;
        grade_px(gx, r, gg, b);
        double m = 1;
        if (iris) { double dx = x - icx, dy = y - icy; m = clamp01((ir - std::sqrt(dx * dx + dy * dy)) / (1.5 * H / 1920.0) + 0.5); }
        if (g.vignette > 0) { double dx = (x - W * 0.5) / (W * 0.5), dy = (y - H * 0.5) / (H * 0.5); m *= 1 - g.vignette * (0.6 * dx * dx + 0.4 * dy * dy); }
        double L = 0.2126 * r + 0.7152 * gg + 0.0722 * b;
        double n = g.grain > 0 ? (hash01((uint32_t)(x * 73856093u) ^ (uint32_t)(y * 19349663u) ^ (uint32_t)(f * 83492791u)) - 0.5) * 2 * g.grain * (0.35 + 2.6 * L * (1 - L)) : 0;
        double dither = (hash01((uint32_t)(x * 2654435761u) ^ (uint32_t)(y * 40503u) ^ (uint32_t)f) - 0.5) / 255.0;
        o[3 * x] = (uint8_t)std::lround(clamp01((r + n) * m + dither) * 255);
        o[3 * x + 1] = (uint8_t)std::lround(clamp01((gg + n) * m + dither) * 255);
        o[3 * x + 2] = (uint8_t)std::lround(clamp01((b + n) * m + dither) * 255);
      }
    }
    fwrite(outf.data(), 1, outf.size(), E);
    if (f % 90 == 0) std::cerr << "frame " << f << "/" << N << "\n";
  }
  int rc = pclose(E);
  if (rc != 0) { std::cerr << "encoder exit " << rc << "\n"; return 4; }

  // storyboard: the middle frame of every shot, labelled, tiled
  string sb = out + "/" + (q == "draft" ? "storyboard-draft.jpg" : "storyboard.jpg");
  string sel; int n = 0;
  for (auto& s : shots) { double m = (s.t0 + s.t1) / 2; char b[64]; snprintf(b, sizeof b, "%slt(prev_pts*TB\\,%.3f)*gte(pts*TB\\,%.3f)", n ? "+" : "", m, m); sel += b; n++; }
  int cols = 6, rows = (n + cols - 1) / cols;
  char cmd[16384];
  snprintf(cmd, sizeof cmd, "ffmpeg -nostdin -v error -y -i %s -vf \"select='%s',scale=270:480,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='%%{n}  %%{pts\\:hms}':x=8:y=8:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.5,tile=%dx%d:padding=6:color=0x111111\" -frames:v 1 -q:v 3 %s",
           sh_quote(vid).c_str(), sel.c_str(), cols, rows, sh_quote(sb).c_str());
  if (system(cmd) != 0) std::cerr << "storyboard failed\n";
  std::cerr << "done " << vid << "\n";
  return 0;
}
