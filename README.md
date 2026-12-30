# 우사기의 서울 산책
[최신판 플레이](https://kuleeee.github.io/usagi-meadow/)

GitHub Pages는 main 루트의 실행판 하나만 제공한다. 강남 에디션 v20은 seoul-v20의 b87071a에서 가져왔다. 산책 지도에서 목적지를 선택하거나 왼쪽 스틱과 WASD로 이동한다. 가까운 풀을 누르고 위로 당겨 수확한다. 이전 v11 배포는 a7d7e0c에 보존했다.

업데이트 시 루트의 실행 파일과 에셋을 교체하고 index.html의 bundle.js 쿼리 버전을 올린다. 이전 버전 경로에는 기본 주소로 연결하는 index.html만 남긴다. 기존 소스 및 실행판은 Git 이력에 보존한다. v7.1은 7769c97, v9와 v10 동시 공개 시점은 79d276d다.

지도 © OpenStreetMap contributors, [ODbL](https://www.openstreetmap.org/copyright). 파생 자료는 게임 일시정지 메뉴에서 받을 수 있다.
## v16 상가 조사와 재현 범위
산책 지도에서 폴 바셋, 명동칼국수, 솔솥 · CU를 고릅니다. 시작 해시는 #coffee #food #mall 입니다. v15의 가상 찻집과 사진관은 교체했습니다. 기존 광화문 100m 구간 동편의 인근 상권이며 문에서 직선거리 약 200m입니다. 새로운 시청·청계 확장은 없습니다.

2026-12-30 조회. © OpenStreetMap contributors [건물 50](https://www.openstreetmap.org/way/223158453), [57](https://www.openstreetmap.org/way/554305334). city.json의 shops에 OSM 노드 번호, 원점 기준 X/Z, 업종과 자료상 층을 보관합니다. ODbL 1.0. 지도 재추출 시 shops 배열을 보존하고 면 순서를 재검토해야 합니다. 상호와 층수는 아래 자료와 대조했습니다.

- 종로1길 50 1층 [폴앤밀도 폴 바셋 광화문점](https://www.baristapaulbassett.co.kr/store/StoreView.pb?shopSeq=2000019001) 공식 외부 및 실내 사진 2장으로 검은 프레임, 유리, 입간판, 목재 좌석과 밝은 글자를 참고했습니다.
- 같은 건물 지하 1층 [솔솥 광화문 케이트윈점](https://db114.kr/place/food/view/F22_3000000_3000000-101-2022-00123), [CU종로K트윈타워점](https://opengo.kr/5601fac00e887edf2cc43882). 편의점은 지도 지점이 외곽선 밖이라 주소 기준 연결입니다. 실제 지하 통로 대신 지상에 B1 표시를 붙인 전시창을 만들었습니다.
- 종로1길 57 2층 [명동칼국수](https://82rg.com/nearby/restaurant/1733). 인접 OSM 554305333은 지붕으로 분류돼 막고 있던 가상 건물을 제외했습니다.

지도상의 점은 건물 연결과 배치 순서에 사용합니다. 건물별 면 선택과 매장 폭은 수동 설정이며 retail.js가 업종별 입체 부품을 조립합니다. 출입구와 창의 위치, 안내 문구와 색, 실내와 간판은 각색했습니다. 입장 불가. 실시간 영업과 현장 실측은 미확인입니다. 사진, 로고 파일, 업체 DB 원문은 포함하지 않습니다. 상표와 사진 권리는 원권리자에게 있으며 제휴 관계가 없습니다.

별도 지시가 없으면 최신판 완성 시 이 주소에 반영하고 공개 사이트에서 검증한다.

강남 지도 파생 자료 [district18.js](district18.js) © OpenStreetMap contributors, ODbL 1.0.

[강남 v20 텍스처 출처 및 라이선스](Materials.md)
