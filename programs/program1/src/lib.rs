use anchor_lang::prelude::*;
use program2::program::Program2;

// This is your program's public key and it will update
// automatically when you build the project.
declare_id!("Edonruj6zd5TfLuKjmT86KV76nPAogDmXbUiiGLgJHg5");

#[program]
pub mod program1 {
    use super::*;
    pub fn initialize(ctx: Context<Initialize>, data: u64) -> Result<()> {
        ctx.accounts.new_account.data = data;
        msg!("Changed data to: {}!", data); // Message will show up in the tx logs
        Ok(())
    }

    // Update existing account's data
    pub fn update_data(ctx: Context<UpdateData>, new_data: u64) -> Result<()> {
        ctx.accounts.existing_account.data = new_data;
        msg!("Updated data to: {}!", new_data);
        Ok(())
    }

    // Update existing account's data
    pub fn increment_data(ctx: Context<IncData>) -> Result<()> {
        let data = ctx.accounts.existing_account.data;
        ctx.accounts.existing_account.data = data + 1;
        msg!("Updated data by 1!");
        Ok(())
    }

    // #lets make note of this
    pub fn call_program_2(ctx: Context<CallProgram2>) -> Result<()> {
        // CPI to Program B
        let cpi_ctx = CpiContext::new(
            ctx.accounts.program2.to_account_info(),
            program2::cpi::accounts::MulData {
                existing_account: ctx.accounts.program2_account.to_account_info(),
                signer: ctx.accounts.signer.to_account_info()
            },
        );
        program2::cpi::multiple_data(cpi_ctx)?;

        msg!("CPI to Program B completed!");
        Ok(())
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
pub struct UpdateData<'info> {
    #[account(mut)] // Mark as mutable since we're changing its data
    pub existing_account: Account<'info, NewAccount>,
    #[account(mut)] // Signer must be mutable because we might deduct lamports
    pub signer: Signer<'info>,
}

// Accounts for updating data
#[derive(Accounts)]
pub struct IncData<'info> {
    #[account(mut)] // Mark as mutable since we're changing its data
    pub existing_account: Account<'info, NewAccount>,
    #[account(mut)] // Signer must be mutable because we might deduct lamports
    pub signer: Signer<'info>,
}

// #lets make a note of this 
#[derive(Accounts)]
pub struct CallProgram2<'info> {
    /// CHECK: This account is owned by Program2 and we're forwarding it via CPI
    #[account(mut)]
    pub program2_account: AccountInfo<'info>, // Shared account with Program B
     #[account(mut)] // Signer must be mutable because we might deduct lamports
    pub signer: Signer<'info>,
    // Program B's program ID
    pub program2: Program<'info, Program2>,
}

#[account]
pub struct NewAccount {
    data: u64,
}
