// 암호학적으로 안전한 난수로 [0, maxExclusive) 정수를 편향 없이 뽑는다.
// - Math.random() 대신 Web Crypto API의 crypto.getRandomValues()를 쓴다.
// - 32비트 범위(2^32)가 maxExclusive로 나눠떨어지지 않으면 `%`만 쓸 때 낮은 값 쪽에 미세한
//   편향이 생기므로, 나머지 구간에 걸린 값은 버리고 다시 뽑는다(거부 샘플링).
// 로또 번호 생성기·비밀번호 생성기가 함께 쓴다. 테스트에서는 fill을 바꿔 끼울 수 있다.

export type RandomFill = (buf: Uint32Array) => void;

export const cryptoFill: RandomFill = (buf) => {
  crypto.getRandomValues(buf);
};

export function secureRandomInt(maxExclusive: number, fill: RandomFill = cryptoFill): number {
  const range = 0x100000000; // 2^32, Uint32 값의 가짓수
  const limit = range - (range % maxExclusive); // range 이하에서 maxExclusive의 배수인 가장 큰 경계
  const buf = new Uint32Array(1);
  let value: number;
  do {
    fill(buf);
    value = buf[0];
  } while (value >= limit); // 편향 구간(경계 이상)에 걸리면 다시 뽑음
  return value % maxExclusive;
}
