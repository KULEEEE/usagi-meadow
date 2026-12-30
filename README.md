# 우사기의 야하! 서울 산책 v9

브라우저에서 Usagi-Seoul-v9.html을 열거나 ZIP 압축을 풀고 이 폴더에서 python3 -m http.server 8399 실행 후 http://localhost:8399 접속. WebGL 2가 필요하다. 단일판은 최신 브라우저의 DecompressionStream이 필요하다. 모바일 파일 미리보기는 자바스크립트를 차단할 수 있다.

- 바닥 탭으로 자동 길 찾기, PC에서는 WASD. 빈 곳 드래그로 카메라 회전, 두 손가락이나 휠로 거리 조절. 종로 가기 버튼은 삼일문을 통과하는 자동 산책이다. 바닥을 누르면 목적지를 바꿀 수 있다. 첫 방문 보수 6장.
- 산책에서는 풀이나 가까운 풀을 누르면 접근한다. 잡초를 다시 잡고 화면 높이 약 10% 위로 끌어 놓는다. 60% 이상 성공, 80~110% 완벽. 보라색은 0.35초 유지. 72포기가 16초 뒤 재생한다. 기본 2장, 굵은 풀 +2, 금씨앗 +3 및 씨앗 1개, 완벽 +2. 일반 1칸, 완벽 2칸으로 6칸을 채우면 14초간 피버. 반경 3.6 안에서 최대 12포기를 동시에 수확하고 보수 두 배와 이동 가속을 얻는다.
- 장비점에서 4, 10, 24, 48장으로 강화하고 마지막 단계는 황금 씨앗 1개도 필요하다. 장갑은 범위 및 동시 수확 수를 늘리고 운동화는 이동과 수확 연출을 단축하며 바구니는 포기당 1장씩 더 준다.
- 45초 알바는 장비가 적용되지 않는 기록 모드. 목표 10포기. 굵은 풀과 황금 씨앗, 연속 완벽 3회 보너스, 의뢰 보너스, 누적 보수 30장마다 승급(최고 5) 유지. 산책 보수도 승급에 합산한다. Ⅱ에서 그래픽 화질, FPS 표시, 재시작 지원.
- 저장은 브라우저 및 주소별 localStorage에 한정. 기존 저장과 같은 출처에서는 누적 보수를 첫 잔액으로 이전한다. 외부 서버에 동기화하지 않는다.
- 원본 기준 7769c97. npm ci 후 npm run build, python3 offline.py 순으로 단일 파일을 다시 만든다. split.py는 인계된 SeoulMobile.glb를 인자로 받아 두 지역 GLB를 분리한다. Blender 원본과 원본 모바일 GLB는 별도 인계물 #227. v7.1 우사기, 동작, 효과음과 제공 서울 모델을 사용한다. Three.js 라이선스는 THREE-LICENSE 참조. 외부 재배포 권리는 별도 확인이 필요하다.

### 참고와 사용 범위

- [Seoul 3D Atlas](https://github.com/synabreu/seoul-3d-atlas) · MIT. 서울 도시 디오라마의 건물 단순화, 반복 수목과 정적 배포 방식 참고. 별도 배포 데이터는 가져오지 않았다.
- [LocationQuest](https://github.com/gelb2/LocationQuest) · Apache-2.0. 서울 지도 게임의 지역 전환과 탐색 흐름 참고. 두 저장소 모두 README와 라이선스 정보를 확인했으며 코드, 모델, 음원과 타일은 복사하지 않았다.
- [서울관광재단 Visit Seoul](https://korean.visitseoul.net/nature/%ED%83%91%EA%B3%A8%EA%B3%B5%EC%9B%90/KOP001577) 삼일문, [GPSmyCity](https://www.gpsmycity.com/attractions/tapgol-park-2353.html) 팔각정, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Korea-Seoul-Tapgol_Park_10_Storied_Pagoda_at_Wongaksa_0095-06.JPG) 석탑과 유리 보호각, [조선비즈](https://biz.chosun.com/site/data/html_dir/2014/08/01/2014080102227.html) 수목과 입구 배치. 사진과 기사는 형태 참고에만 사용했다. 외부 사진이나 텍스처는 배포물에 포함하지 않는다.
- 실행 엔진 Three.js MIT. 공용 우사기 GLB와 음성은 v3 제공본 그대로이며 외부 재사용 권리를 별도로 확인하지 않았다.
