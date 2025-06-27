use anchor_lang::prelude::*;

// This is your program's public key and it will update
// automatically when you build the project.
declare_id!("2LVPU9iD1TnDtm1QPMZfBShR4DczoFfVQMfvno3NnDKw");

#[program]
pub mod program2 {
    use super::*;
    pub fn initialize(ctx: Context<Initialize>, data: u64) -> Result<()> {
        ctx.accounts.new_account.data = data;
        msg!("Changed data to: {}!", data); // Message will show up in the tx logs
        Ok(())
    }

    // Update existing account's data
    pub fn multiple_data(ctx: Context<MulData>) -> Result<()> {
        let data = ctx.accounts.existing_account.data;
        ctx.accounts.existing_account.data = data * 2;
        msg!("Multiplied data by 2!");
        Ok(())
    }

     // Update existing account's data
    pub fn multiple_random(ctx: Context<MulRandom>, data: u64 ) -> Result<u64> {
        let new_data = data * 2;
        msg!("Multiplied data by 2!");
        Ok(new_data)
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    // We must specify the space in order to initialize an account.
    // First 8 bytes are default account discriminator,
    // next 8 bytes come from NewAccount.data being type u64.
    // (u64 = 64 bits unsigned integer = 8 bytes)
    #[account(init, payer = signer, space = 8 + 8)]
    pub new_account: Account<'info, NewAccount>,
    #[account(mut)]
    pub signer: Signer<'info>,
    pub system_program: Program<'info, System>,
}

// Accounts for updating data
#[derive(Accounts)]
pub struct MulData<'info> {
    #[account(mut)] // Mark as mutable since we're changing its data
    pub existing_account: Account<'info, NewAccount>,
    #[account(mut)] // Signer must be mutable because we might deduct lamports
    pub signer: Signer<'info>,
}

// Accounts for Multiply random data
#[derive(Accounts)]
pub struct MulRandom<'info> {
    #[account(mut)] // Signer must be mutable because we might deduct lamports
    pub signer: Signer<'info>,
}

#[account]
pub struct NewAccount {
    data: u64,
}
