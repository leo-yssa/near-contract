import {call, near, NearBindgen} from "near-sdk-js";


@NearBindgen({})
export class DeployContract {

    @call({})
    deployContract({ newAccountId, wasmBytes }: { newAccountId: string; wasmBytes: number[] }): string {
        // 현재 계정에 컨트랙트를 배포합니다.
        const signerAccountId = near.signerAccountId();
        const promise = near.promiseBatchCreate(newAccountId);

        near.log(`promise= ${promise} signerAccountId= ${signerAccountId}`);

        const wasm = new Uint8Array(wasmBytes);

        near.promiseBatchActionDeployContract(promise, wasm);

        near.log(`contract deploy to ${promise} by ${signerAccountId}`);

        return `contract deploy to ${promise} by ${signerAccountId}`;
    }
}