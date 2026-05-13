module.exports = {
  // root: true 로 ESLint가 상위 디렉토리로 올라가지 않게 막음.
  // shaka-player 빌드 중 앱 루트의 Babel 의존 ESLint 설정을 불러와
  // 파싱 오류가 나는 것을 방지.
  root: true,
};
