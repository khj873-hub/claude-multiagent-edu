import Link from "next/link";

export default function NotFound() {
  return (
    <section className="wrap doc">
      <h1>페이지를 찾을 수 없습니다</h1>
      <p>아직 공개되지 않은 자료이거나 주소가 바뀌었을 수 있습니다.</p>
      <p><Link href="/">처음으로 돌아가기</Link></p>
    </section>
  );
}
