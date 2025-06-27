const anchor = require("@coral-xyz/anchor");
const { Connection, PublicKey, Keypair, SystemProgram } = require("@solana/web3.js");
const idl = require("../target/idl/program1.json");
const { BN } = require('bn.js');

const keypairJson = [46, 61, 187, 123, 73, 189, 173, 102, 161, 11, 218, 29, 210, 34, 181, 79, 45, 85, 183, 249, 10, 14, 55, 209, 168, 7, 229, 253, 28, 154, 158, 231, 169, 117, 63, 37, 119, 59, 0, 26, 56, 226, 185, 6, 241, 155, 5, 253, 94, 92, 14, 117, 82, 63, 138, 9, 209, 103, 156, 190, 85, 31, 181, 129];
const secretKey = Uint8Array.from(keypairJson);
const wallet = new anchor.Wallet(Keypair.fromSecretKey(secretKey));
const connection = new Connection('https://api.devnet.solana.com', 'confirmed');
let newAccountKp;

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

async function callInitialize() {
  newAccountKp = Keypair.generate();
  console.log(newAccountKp);
  const program = setupProgram();

  // Send transaction
  const data = new BN(44);
  const txHash = await program.methods
    .initialize(data)
    .accounts({
      newAccount: newAccountKp.publicKey,
      signer: wallet,
      systemProgram: SystemProgram.programId,
    })
    .signers([newAccountKp])
    .rpc();
  console.log(`Use 'solana confirm -v ${txHash}' to see the logs`);

  try {
    await connection.confirmTransaction(txHash);

    const accountData = await program.account.newAccount.fetch(newAccountKp.publicKey);
    console.log('Stored value (data):', accountData.data.toString());
  } catch (error) {
    console.error('Error reading account:', error);
    throw error;
  }
}

async function callUpdateData() {
  console.log(newAccountKp);
  const program = setupProgram();

  // Update existing account
  const txHash = await program.methods.updateData(new anchor.BN(1099)) // New value
    .accounts({
      existingAccount: newAccountKp.publicKey, // Use existing account address
      signer: wallet.publicKey
    })
    .rpc();

  try {
    await connection.confirmTransaction(txHash);

    const accountData = await program.account.newAccount.fetch(newAccountKp.publicKey);
    console.log('Stored value (data):', accountData.data.toString());
  } catch (error) {
    console.error('Error reading account:', error);
    throw error;
  }
}

async function callIncrementData() {
  console.log(newAccountKp);
  const program = setupProgram();

  // Inc existing account
  const txHash = await program.methods.incrementData() // New value
    .accounts({
      existingAccount: newAccountKp.publicKey, // Use existing account address
      signer: wallet.publicKey
    })
    .rpc();

  try {
    await connection.confirmTransaction(txHash);

    const accountData = await program.account.newAccount.fetch(newAccountKp.publicKey);
    console.log('Stored value (data):', accountData.data.toString());
  } catch (error) {
    console.error('Error reading account:', error);
    throw error;
  }
}

async function callCallProgram2() {
  // pass below value which is being used in program1Interactions.js
   const newAccountJson = [
       75,  50,  10, 111, 101,  47, 249, 248,  23,  67, 161,
      164,  51, 162, 115, 227, 248,  66,  72, 142,  39,  76,
       74, 140,  98, 232,  61, 226,  31,  19,  16, 199, 181,
       70, 178, 254,  55,  71, 145,  22,  19, 133, 113, 135,
       26,  34,  24,  12, 130,  99, 149, 180, 169, 177, 158,
      223, 135, 137, 227, 116, 110, 148, 190,  91
    ];
  const newAccountSecretKey = Uint8Array.from(newAccountJson);
  const program2ExistingAccount = Keypair.fromSecretKey(newAccountSecretKey);
  console.log(program2ExistingAccount);
  const program = setupProgram();

  // Inc existing account
  const txHash = await program.methods.callProgram2() // New value
    .accounts({
      program2Account: program2ExistingAccount.publicKey, // Use existing account address
      signer: wallet.publicKey,
      program2: "2LVPU9iD1TnDtm1QPMZfBShR4DczoFfVQMfvno3NnDKw",
    })
    .rpc();

  try {
    await connection.confirmTransaction(txHash);
  } catch (error) {
    console.error('Error reading account:', error);
    throw error;
  }
}

// Run the function
// callInitialize().then(data => {
//   console.log('Successfully called initialize & read value:');
//   callUpdateData().then(data => {
//     console.log('Successfully called update & read value:');
//     callIncrementData().then(data => {
//       console.log('Successfully called increment & read value:');
//     });
//   });
// });

 callCallProgram2().then(data => {
      console.log('Successfully called increment & read value:');
    });

