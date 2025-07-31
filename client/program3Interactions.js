const anchor = require("@coral-xyz/anchor");
const { Connection, PublicKey, Keypair, SystemProgram } = require("@solana/web3.js");
const idl = require("../target/idl/program3.json");
const { BN } = require('bn.js');

const keypairJson = [46, 61, 187, 123, 73, 189, 173, 102, 161, 11, 218, 29, 210, 34, 181, 79, 45, 85, 183, 249, 10, 14, 55, 209, 168, 7, 229, 253, 28, 154, 158, 231, 169, 117, 63, 37, 119, 59, 0, 26, 56, 226, 185, 6, 241, 155, 5, 253, 94, 92, 14, 117, 82, 63, 138, 9, 209, 103, 156, 190, 85, 31, 181, 129];
const secretKey = Uint8Array.from(keypairJson);
const wallet = new anchor.Wallet(Keypair.fromSecretKey(secretKey));
const connection = new Connection('https://api.devnet.solana.com', 'confirmed');

// In your implementation
function setupProgram() {
  const provider = new anchor.AnchorProvider(
    connection,
    wallet,
    { commitment: "confirmed" }
  );
  anchor.setProvider(provider);
  const program = new anchor.Program(idl, provider);
  return program;
}

async function callIncrementData() {
  const program = setupProgram();
  // console.log(program);
  console.log("programId", program.programId);

  // Derive the PDA address (same as the program logic)
  const [pdaAccount, bump] = await anchor.web3.PublicKey.findProgramAddress([
    Buffer.from("hello_world"), // Fixed seed
    wallet.publicKey.toBuffer()
  ], program.programId
  );

  console.log("pdaAccount", pdaAccount);
  let txHash;
  try {
    const accountInfo = await connection.getAccountInfo(pdaAccount);
    if (!accountInfo) {
      console.log("PDA does not exists.");
      txHash = await program.methods.initializepda(bump).accounts({
        signer: wallet.publicKey,
        pdaAccount,
        systemProgram: SystemProgram.programId
      })
        .rpc();
      console.log("Initialization succeed!")
    } else {
      console.log("PDA already exists, skipping initialization.");
      // Inc existing account
      txHash = await program.methods.incrementData() // New value
        .accounts({
          pdaAccount: pdaAccount, // PDA Account derived from the seeds
          signer: wallet.publicKey, // Signer (user) who is paying for the transaction
          // systemProgram: SystemProgram.programId // Required for creating and modifying accounts
        })
        .rpc();

      console.log(txHash);
    }

    await connection.confirmTransaction(txHash);

    const accountData = await program.account.pdaAccount.fetch(pdaAccount);
    console.log('Stored value (data):', accountData.data.toString());
  } catch (error) {
    console.error('Error reading account:', error);
    throw error;
  }
}

async function callDecrementData() {
  const program = setupProgram();
  // console.log(program);
  console.log("programId", program.programId);

  // Derive the PDA address (same as the program logic)
  const [pdaAccount, bump] = await anchor.web3.PublicKey.findProgramAddress([
    Buffer.from("hello_world"), // Fixed seed
    wallet.publicKey.toBuffer()
  ], program.programId
  );

  console.log("pdaAccount", pdaAccount);
  let txHash;
  const accountInfo = await connection.getAccountInfo(pdaAccount);
  if (!accountInfo) {
    console.log("PDA does not exists.");
    txHash = await program.methods.initializepda(bump).accounts({
      signer: wallet.publicKey,
      pdaAccount,
      systemProgram: SystemProgram.programId
    })
      .rpc();
    console.log("Initialization succeed!")
  } else {
    console.log("PDA already exists, skipping initialization.");
    // Inc existing account
    txHash = await program.methods.decrementValue() // New value
      .accounts({
        pdaAccount: pdaAccount, // PDA Account derived from the seeds
        signer: wallet.publicKey, // Signer (user) who is paying for the transaction
        systemProgram: SystemProgram.programId // Required for creating and modifying accounts
      })
      .rpc();

    console.log(txHash);
  }

  try {
    await connection.confirmTransaction(txHash);

    const accountData = await program.account.pdaAccount.fetch(pdaAccount);
    console.log('Stored value (data):', accountData.data.toString());
  } catch (error) {
    console.error('Error reading account:', error);
    throw error;
  }
}

// callIncrementData().then(data => {
//   console.log('Successfully called increment & read value:');
// });

callDecrementData().then(data => {
  console.log('Successfully called decrement & read value:');
})

