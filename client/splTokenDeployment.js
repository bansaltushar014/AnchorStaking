const { createMint, getOrCreateAssociatedTokenAccount, mintTo , getAssociatedTokenAddress, getAccount} = require("@solana/spl-token");
const { Keypair, PublicKey } = require("@solana/web3.js");
const anchor = require("@project-serum/anchor");

const connection = new anchor.web3.Connection("https://api.devnet.solana.com", "confirmed");
const keypairJson = [46, 61, 187, 123, 73, 189, 173, 102, 161, 11, 218, 29, 210, 34, 181, 79, 45, 85, 183, 249, 10, 14, 55, 209, 168, 7, 229, 253, 28, 154, 158, 231, 169, 117, 63, 37, 119, 59, 0, 26, 56, 226, 185, 6, 241, 155, 5, 253, 94, 92, 14, 117, 82, 63, 138, 9, 209, 103, 156, 190, 85, 31, 181, 129];
const secretKey = Uint8Array.from(keypairJson);
const wallet = new anchor.Wallet(Keypair.fromSecretKey(secretKey));

const deploySPLToken = async () => {
  // Create new mint
  const mint = await createMint(
    connection,
    wallet.payer,        // payer of transaction
    wallet.publicKey,    // mint authority
    null,                // freeze authority (null if none)
    6                    // decimals
  );
  console.log("New SPL Token Mint:", mint.toBase58());

  // Create ATA for the wallet
  const userATA = await getOrCreateAssociatedTokenAccount(
    connection,
    wallet.payer,
    mint,
    wallet.publicKey
  );
  console.log(`userAta is done!`);

  // Mint some tokens to the wallet
  await mintTo(
    connection,
    wallet.payer,
    mint,
    userATA.address,
    wallet.payer,
    1_000_000_000 // amount (with decimals)
  );
  console.log("Minted tokens to ATA:", userATA.address.toBase58());
};

async function getSPLTokenBalance(ownerPublicKey, mintPublicKey) {
  // Derive the ATA (Associated Token Account) for this wallet + mint
  const ata = await getAssociatedTokenAddress(
    mintPublicKey,     // token mint (like ERC20 address)
    ownerPublicKey     // wallet address
  );
  console.log(`ata received!`);
  try {
    // Fetch ATA account info
    const accountInfo = await getAccount(connection, ata);

    // `amount` is in smallest units (like wei in Ethereum)
    console.log(`Balance (raw): ${accountInfo.amount}`);
    return accountInfo.amount;
  } catch (err) {
    if (err.message.includes("Failed to find account")) {
      console.log("Token account does not exist (balance = 0).");
      return 0n; // BigInt zero
    }
    throw err; // rethrow other errors
  }
}

// deploySPLToken.then(()=>{
//     console.log(`Deploy SPL Token successful!`);
// })

// ownerPublicKey: F6YTbkguHzEWaCH3ESsC82KhTQg4QTiJxfXSBjLbMm33
// mintPublicKey: H855JzasgQMHNSRwgK3QBHJK1i7LLwyNcyJy5Q6J7D1A
const mintPublicKey = new PublicKey("H855JzasgQMHNSRwgK3QBHJK1i7LLwyNcyJy5Q6J7D1A");
getSPLTokenBalance(wallet.publicKey, mintPublicKey).then(()=>{
    console.log(`Deploy SPL Token successful!`);
})