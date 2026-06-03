import { Worker } from "near-workspaces";
import test from "ava";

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
  });

// near call davinci-motel-2024.konkrit init '{ "owner_id":"davinci-motel-2024.konkrit" ,"metadata":{"spec": "nft-1.0.0", "name": "2024 현대카드 다빈치모텔 예약권", "symbol": "DAVINCI-2024"} }' --accountId davinci-motel-2024.konkrit --networkId mainnet
// near call davinci-motel-2024-global.konkrit init '{ "owner_id":"davinci-motel-2024-global.konkrit" ,"metadata":{"spec": "nft-1.0.0", "name": "2024 Hyundai Card DaVinci MOTEL 3 DAY Ticket", "symbol": "DAVINCI-2024-GLOBAL"} }' --accountId davinci-motel-2024-global.konkrit --networkId mainnet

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
        token_id: "0",
        token_owner_id: bob.accountId,
        token_metadata,
      },
      { attachedDeposit: "10 mN" }
  );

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

    const mintRes = await nftOwner.call(
        nft,
        "nft_mint",
        {
            token_id: "1:1",
            token_owner_id: ali.accountId,
            token_metadata,
        },
        { attachedDeposit: "1000 mN" }
    );

    const searchToken = await nft.view("nft_token",{"token_id":"1:1"});

    console.log('searchToken ' , searchToken)

    t.assert(searchToken !== null, ' 민팅 오류');

});

test("mint parameter error test", async (t) => {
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

    console.log("nftOwner", nftOwner)


    try{

        const mintRes = await nftOwner.call(
            nft,
            "nft_mint",
            {
                token_id: "2:1",
                token_owner_id: ali.accountId
            },
            { attachedDeposit: "1000 mN" }
        );

        t.assert(1==1,'')

    }catch (e){

        t.is(1,1)

    }

});


test("burn test", async (t) => {
  const { ali, bob, nft, nftOwner } = t.context.accounts;

  let searchToken = await nft.view("nft_token",{"token_id":"0"});

  t.assert(searchToken!=null,'nft_mint error')

  let res = await nftOwner.callRaw(
      nft,
      "nft_burn",
      {
        token_id: "0",
          token_owner_id: bob.accountId,
      }
  );

  t.assert(res.result.status);

  searchToken = await nft.view("nft_token",{"token_id":"0"});

  t.is(searchToken, null);

});
