use anchor_lang::prelude::*;
use anchor_spl::token::{self, transfer, Token, TokenAccount, Transfer};

declare_id!("7cZQV2YDo9mN5qZ75Xfgad2S17ynnsxU2o7fEqp2iRAc");

#[program]
pub mod program4 {
    use super::*;

    pub fn initialize_pda(ctx: Context<InitializePDA>) -> Result<()> {
        let pda_account = &mut ctx.accounts.pda_account;
        // set initial values, e.g.:
        // pda_account.amount_locked = 0;
        Ok(())
    }
    pub fn lock_tokens(ctx: Context<LockTokens>, amount: u64, pda_bump: u8) -> Result<()> {
        let user_key = ctx.accounts.user.key();
        let user_key_bytes = user_key.as_ref();

        let seeds: &[&[u8]] = &[b"vault", user_key_bytes, &[pda_bump]];
        let signer = &[seeds];
        token::transfer(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.user_ata.to_account_info(),
                    to: ctx.accounts.vault_ata.to_account_info(),
                    authority: ctx.accounts.user.to_account_info(),
                },
                signer,
            ),
            amount,
        )?;
        Ok(())
    }
}

#[derive(Accounts)]
pub struct InitializePDA<'info> {
    #[account(mut)]
    pub signer: Signer<'info>,
    #[account(
        init,
        payer = signer,
        space = 8 + 8,
        seeds = [b"vault", signer.key().as_ref()],
        bump,
    )]
    pub pda_account: Account<'info, PDAAccount>,
    pub system_program: Program<'info, System>,
}

// Anchor Accounts context for the lock_tokens instruction
#[derive(Accounts)]
pub struct LockTokens<'info> {
    #[account(mut)]
    pub user: Signer<'info>,
    #[account(mut)]
    pub user_ata: Account<'info, TokenAccount>,
    #[account(mut)]
    pub vault_ata: Account<'info, TokenAccount>,
    #[account(seeds = [b"vault", user.key().as_ref()], bump)]
    pub pda_account: Account<'info, PDAAccount>, // change UncheckedAccount to Account if holding data
    pub token_program: Program<'info, Token>,
}

#[account]
pub struct PDAAccount {
    pub data: i64,
}
