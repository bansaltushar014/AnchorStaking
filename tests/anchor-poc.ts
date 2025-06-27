import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { AnchorPoc } from "../target/types/anchor_poc";
import { PublicKey, Connection, Keypair, SystemProgram } from "@solana/web3.js";
import BN from "bn.js";

describe("anchor-poc", () => {
  // Configure the client to use the local cluster.
  anchor.setProvider(anchor.AnchorProvider.env());
  const keypairJson = [
    48, 44, 74, 89, 5, 211, 119, 203, 14, 160, 175, 246, 118, 235, 31, 121, 48, 92, 91, 162, 101, 172, 192, 177, 19, 218, 18, 242, 203, 66,
    187, 19, 128, 81, 146, 146, 206, 137, 57, 198, 114, 14, 41, 180, 100, 158, 72, 121, 54, 150, 151, 138, 139, 155, 77, 196, 209, 62, 5,
    70, 236, 67, 53, 139,
  ];
  const secretKey = Uint8Array.from(keypairJson);
  const wallet = new anchor.Wallet(Keypair.fromSecretKey(secretKey));
  const newAccountKp = Keypair.generate();
  const program = anchor.workspace.anchorPoc as Program<AnchorPoc>;

  it("Is initialized!", async () => {
    // Add your test here.
    const data = new BN(42);
    const tx = await program.methods
      .initialize(data)
      .accounts({
        newAccount: newAccountKp.publicKey,
        signer: wallet,
        systemProgram: SystemProgram.programId,
      })
      .signers([newAccountKp])
      .rpc();
    console.log("Your transaction signature", tx);
  });
});
