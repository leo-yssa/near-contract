# Rebuild contract

NEAR Protocol 기반의 NFT 스마트 컨트랙트 저장소입니다.

## 파일 및 폴더 설명

### src/contracts/nep-171.ts
NEP-171 규격 기반의 메인 NFT 스마트 컨트랙트 파일입니다.

### src/deploy/contract.ts
WASM 바이트코드를 전달받아 대상 계정에 컨트랙트를 배포하는 컨트랙트입니다.

### src/lib/
NEAR NEP-171 규격을 구현한 공통 라이브러리 및 Access Control (소유자 권한 제어) 코드들이 포함되어 있습니다.

### sandbox-test/
스마트 컨트랙트 기능 검증을 위한 AVA 기반 로컬 통합 샌드박스 테스트 폴더입니다.