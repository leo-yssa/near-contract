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
    max_total_supply: 1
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

test("mint test", async (t) => {
    const { ali, bob, nft, nftOwner } = t.context.accounts;

    let nft_max_total_supply =  await nft.view("nft_max_total_supply",'');

    console.log('nft_max_total_supply',nft_max_total_supply)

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

    console.log("nftOwner", nftOwner)

    await nftOwner.call(
        nft,
        "nft_mint",
        {
            token_id: "1",
            token_owner_id: ali.accountId,
            token_metadata,
        },
        { attachedDeposit: "1000 mN" }
    );

    try{
        await nftOwner.call(
            nft,
            "nft_mint",
            {
                token_id: "2",
                token_owner_id: ali.accountId,
                token_metadata,
            },
            { attachedDeposit: "1000 mN" }
        );
    }catch (e){
        console.log("error", "minting 취소")
    }

    const nft_total_supply =  await nft.view("nft_total_supply",'');

    console.log('after nft_total_supply',nft_total_supply)

    t.assert(nft_total_supply == 1, '최대 수량 조건 에러');

});
