use anchor_lang::prelude::*;

declare_id!("54gk5vXfoSMhuyLj5s2hHWYNhf74XuN7g8mMUoqyjKzs");

#[program]
pub mod program3 {
    use super::*;

    pub fn initializepda(ctx: Context<InitializePDA>, bump: u8) -> Result<()> {
        let pda_account = &mut ctx.accounts.pda_account;
        pda_account.data = 0;
        Ok(())
    }

    // Update existing account's data
    pub fn increment_data(ctx: Context<InstructionAccounts>) -> Result<()> {
        let pda_account = &mut ctx.accounts.pda_account;
        pda_account.data += 1; // Increment the value by the provided amount
        msg!("Incremented value to: {}", pda_account.data);
        Ok(())
    }

    // Decrement instruction
    pub fn decrement_value(ctx: Context<InstructionAccounts>) -> Result<()> {
        let pda_account = &mut ctx.accounts.pda_account;
        pda_account.data -= 1; // Decrement the value by the provided amount
        msg!("Decremented value to: {}", pda_account.data);
        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(bump: u8)]
pub struct InitializePDA<'info> {
    #[account(mut)]
    pub signer: Signer<'info>,
    #[account(
        init,
        payer = signer,
        space = 8 + 8,
        seeds = [b"hello_world", signer.key().as_ref()],
        bump,
    )]
    pub pda_account: Account<'info, PDAAccount>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct InstructionAccounts<'info> {
    #[account(mut)]
    pub signer: Signer<'info>,
    #[account(mut,
        seeds = [b"hello_world", signer.key().as_ref()],
        bump,
    )]
    pub pda_account: Account<'info, PDAAccount>,
}

#[account]
pub struct PDAAccount {
    pub data: i64, // This is the value we will increment/decrement
}
