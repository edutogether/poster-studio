// 값을 «페이지에서 돌릴 코드» 안에 리터럴로 끼워 넣을 때 쓴다(CodeQL js/bad-code-sanitization).
// JSON.stringify만으로는 < > / 와 줄 구분 문자(U+2028 · U+2029)가 그대로 남는다 — \uXXXX로 바꾼다. 읽히는 값은 같다.
export const jsLit = (value) =>
  String(JSON.stringify(value)).replace(/[<>/\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
