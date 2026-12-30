# 강남 v20 재질
출처는 [Poly Haven CC0](https://polyhaven.com/license)이다. 사진 및 스캔 기반 PBR 자료를 가공했다. 강남 현장 표면을 직접 촬영한 자료는 아니다. 개별 링크에서 저작자와 원본을 확인할 수 있다.

| 번호 | 자료 | 게임 적용 | WebP 폭 |
| --- | --- | --- | --- |
|0|[Asphalt 02](https://polyhaven.com/a/asphalt_02)|도로, 조명 얼룩과 바퀴 자국|1024|
|1|[Rectangular Paving](https://polyhaven.com/a/rectangular_paving)|보행로|1024|
|2|[Rectangular Facade Tiles](https://polyhaven.com/a/rectangular_facade_tiles)|외벽, 창 사이 띠와 유리 왜곡|1024|
|3|[Bark Platanus](https://polyhaven.com/a/bark_platanus)|나무줄기와 가지|512|
|4|[Brushed Concrete](https://polyhaven.com/a/brushed_concrete)|경계석, 화단, 횡단보도 마모|512|
|5|[Metal Plate](https://polyhaven.com/a/metal_plate)|간판 테두리, 금속 표면, 쇼윈도 반사 변화|512|

source20은 원본 2K JPG, maps20은 패키징된 런타임 맵이다. fetch20.py는 누락된 원본을 가져온다. Pillow 및 NumPy 환경에서 python3 pack20.py로 색상과 OpenGL 노말 벡터, ORM 채널을 가공한다. RGB 순서로 AO, 거칠기, 금속성이다. Three.js가 밉맵을 생성하고 색상만 sRGB로 읽는다. WebP는 전송 압축이며 GPU 메모리에 압축 형태로 남지 않는다. 외벽 부재는 월드 좌표를 기준으로 UV를 맞추며 길바닥은 저주파 변조를 추가했다.
