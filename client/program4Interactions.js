const anchor = require("@coral-xyz/anchor");
const { Connection, PublicKey, Keypair, SystemProgram, Transaction, sendAndConfirmTransaction } = require("@solana/web3.js");
const idl = require("../target/idl/program4.json");
const { BN } = require('bn.js');
const { getAssociatedTokenAddress, createAssociatedTokenAccountInstruction } = require("@solana/spl-token");

const keypairJson = [46, 61, 187, 123, 73, 189, 173, 102, 161, 11, 218, 29, 210, 34, 181, 79, 45, 85, 183, 249, 10, 14, 55, 209, 168, 7, 229, 253, 28, 154, 158, 231, 169, 117, 63, 37, 119, 59, 0, 26, 56, 226, 185, 6, 241, 155, 5, 253, 94, 92, 14, 117, 82, 63, 138, 9, 209, 103, 156, 190, 85, 31, 181, 129];
const secretKey = Uint8Array.from(keypairJson);
const wallet = new anchor.Wallet(Keypair.fromSecretKey(secretKey));
const connection = new Connection('https://api.devnet.solana.com', 'confirmed');
let provider;
// In your implementation
function setupProgram() {
  provider = new anchor.AnchorProvider(
    connection,
    wallet,
    { commitment: "confirmed" }
  );
  anchor.setProvider(provider);
  const program = new anchor.Program(idl, provider);
  return program;
}
const TOKEN_MINT = new PublicKey("H855JzasgQMHNSRwgK3QBHJK1i7LLwyNcyJy5Q6J7D1A"); // ? how to get that? 

async function callLockTokens(amount) {
  const program = setupProgram();
  console.log("programId", program.programId);

  // Derive the PDA address (same as the program logic)
  const [pdaAccount, pdaBump] = await anchor.web3.PublicKey.findProgramAddress([
    Buffer.from("vault"), // Fixed seed
    wallet.publicKey.toBuffer()
  ], program.programId
  );

  console.log("pdaAccount", pdaAccount);
  const userATA = await getAssociatedTokenAddress(TOKEN_MINT, wallet.publicKey);
  const vaultATA = await getAssociatedTokenAddress(TOKEN_MINT, pdaAccount, true);

  let tx;
  const instructions = [];
  try {
    const vaultAccountInfo = await connection.getAccountInfo(vaultATA);
    if (!vaultAccountInfo) {
      console.log("vaultAccountInfo does not exists.");
      instructions.push(
        createAssociatedTokenAccountInstruction(
          wallet.publicKey, // payer
          vaultATA,         // new ATA
          pdaAccount,       // owner of ATA
          TOKEN_MINT        // token mint
        )
      );
      const transaction = new Transaction().add(...instructions);
      const signature = await sendAndConfirmTransaction(connection, transaction, [wallet.payer]);
      console.log("Transaction signature:", signature);
    } else {
      const pdaInfo = await connection.getAccountInfo(pdaAccount);
      if (!pdaInfo) {
        console.log("PDA does not exist. Initializing...");
        await program.methods
          .initializePda()
          .accounts({
            signer: wallet.publicKey,
            pdaAccount: pdaAccount,
            systemProgram: anchor.web3.SystemProgram.programId,
          })
          .rpc();

        console.log("PDA initialized!");
      } else {
        console.log("PDA already exists, skipping initialization.");
        tx = await program.methods
          .lockTokens(new anchor.BN(amount), pdaBump)
          .accounts({
            user: wallet.publicKey,
            userAta: userATA,
            vaultAta: vaultATA,
            pdaAccount: pdaAccount,
            tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID
          })
          .rpc();

        if (instructions.length > 0) {
          TOKEN_PROGRAM_ID
          tx.instructions.unshift(...instructions);
        }
      }
    }
    const txSig = await connection.confirmTransaction(tx);
    console.log("Tokens locked! Transaction signature:", txSig);
  } catch (error) {
    console.error('Error reading account:', error);
    throw error;
  }
}


callLockTokens(1_000_000).then(data => {
  console.log('Successfully called lockedTokens:');
})

