import { Worker } from "near-workspaces";
import test from "ava";

/**
 * 총 발행량 제한 테스트
 */
test.beforeEach(async (t) => {
  // Init the worker and start a Sandbox server
  const worker = await Worker.init();

  // Prepare sandbox for tests, create accounts, deploy contracts, etx.
  const root = worker.rootAccount;

  // Deploy status-message the contract.
  const nft = await root.devDeploy("./build/nft-contract.wasm");

  // Create test accounts
  const ali = await root.createSubAccount("alice");
  const bob = await root.createSubAccount("bob");
  const nftOwner = await root.createSubAccount("owner");

  await nft.call(nft, "init", {
    owner_id: nftOwner.accountId,
    metadata: { spec: "nft-1.0.0", name: "My NFT", symbol: "NFT" },
    transfer_blocked: true
  });


  // Save state for test runs, it is unique for each test
  t.context.worker = worker;
  t.context.accounts = {
    root,
    nft,
    ali,
    bob,
    nftOwner
  };
});

test.afterEach.always(async (t) => {
  await t.context.worker.tearDown().catch((error) => {
    console.log("Failed tear down the worker:", error);
  });
});

test("transfer blocked", async (t) => {
    const { ali, bob, nft, nftOwner } = t.context.accounts;

    let token_metadata = {
        title: "Olympus Mons",
        description: "The tallest mountain in the charted solar system",
        media: null,
        media_hash: null,
        copies: 1,
        issued_at: null,
        expires_at: null,
        starts_at: null,
        updated_at: null,
        extra: null,
        reference: null,
        reference_hash: null,
    };

    await nftOwner.call(
        nft,
        "nft_mint",
        {
            token_id: "1",
            token_owner_id: ali.accountId,
            token_metadata,
        },
        { attachedDeposit: "10 mN" }
    );

    try{
        await ali.call(
            nft,
            "nft_transfer",
            {
                receiver_id:bob.accountId,
                token_id:"1",
            },
            { attachedDeposit: "1"}
        )
    }catch (e){
        console.log(e)
        console.log('토큰 전송 실패')
    }

    const token1 = await nft.view("nft_token",
                                        {
                                            token_id:'1'
                                        }
                                    )


    t.assert(token1.owner_id == ali.accountId, `(실패) 토큰 전송됨  성공 조건: 소유주 `+ali.accountId+` 현재 소유주 : `+token1.owner_id );

});
