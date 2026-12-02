import { useEffect, useState } from "react";

const API_URL = "http://localhost:8001/predict";

export default function WildlifeDetector() {
  const [file, setFile] = useState(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // 선택한 사진을 화면에 보여줄 주소 만들기
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function selectPhoto(e) {
    setFile(e.target.files[0] ?? null);
    setResult(null);
    setError("");
  }

  // FastAPI POST /predict 로 사진 전송
  async function detect() {
    if (!file || loading) return;
    setLoading(true);
    setResult(null);
    setError("");

    try {
      const body = new FormData();
      body.append("file", file);

      const res = await fetch(API_URL, { method: "POST", body });
      if (!res.ok) throw new Error(`사진 처리 실패 (HTTP ${res.status}). FastAPI 터미널을 확인하세요.`);

      setResult(await res.json());
    } catch (err) {
      setError(err instanceof TypeError
        ? "FastAPI에 연결할 수 없습니다. 서버(8001)가 켜져 있는지 확인하세요."
        : err.message);
    } finally {
      setLoading(false);
    }
  }

  // 종류별 마리 수 계산
  const counts = {};
  result?.detections.forEach((d) => {
    counts[d.class] = (counts[d.class] || 0) + 1;
  });

  return (
    <main style={{ maxWidth: 800, margin: "32px auto", padding: 16 }}>
      <h1>🦓 야생동물 탐지</h1>

      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={selectPhoto} disabled={loading} />
      <button onClick={detect} disabled={!file || loading}>
        {loading ? "탐지 중…" : "탐지하기"}
      </button>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      {photoUrl && !result && (
        <img src={photoUrl} alt="선택한 사진" style={{ display: "block", maxWidth: "100%", marginTop: 16 }} />
      )}

      {result && (
        <section>
          <h2>총 {result.count}마리 · 추론 {result.inference_ms}ms</h2>
          <p>
            {Object.entries(counts).map(([name, n]) => `${name} ${n}마리`).join(" · ")}
          </p>

          <svg viewBox={`0 0 ${result.width} ${result.height}`} style={{ display: "block", width: "100%" }}>
            <image href={photoUrl} width={result.width} height={result.height} />

            {result.detections.map((d, i) => {
              const [x1, y1, x2, y2] = d.box;
              const fontSize = Math.max(12, result.width / 45);
              return (
                <g key={i}>
                  <rect x={x1} y={y1} width={x2 - x1} height={y2 - y1}
                    fill="none" stroke="lime" strokeWidth="3" vectorEffect="non-scaling-stroke" />
                  <text x={x1} y={Math.max(fontSize, y1 - 4)} fontSize={fontSize}
                    fill="white" stroke="black" strokeWidth={fontSize / 6} paintOrder="stroke">
                    {d.class} {Math.round(d.confidence * 100)}%
                  </text>
                </g>
              );
            })}
          </svg>
        </section>
      )}
    </main>
  );
}