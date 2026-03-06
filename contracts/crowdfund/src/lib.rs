#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, token, Address, Env, String as SorobanString,
};

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    // Campaign metadata
    Creator,
    Title,
    Description,
    Token,
    TargetAmount,
    Deadline,
    TotalRaised,
    Initialized,
    // Per-user pledge tracking
    Pledge(Address),
}

#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub enum CampaignStatus {
    Active,
    Successful,
    Failed,
}

#[contract]
pub struct CrowdfundContract;

#[contractimpl]
impl CrowdfundContract {
    /// Initialize a new crowdfunding campaign.
    ///
    /// # Arguments
    /// * `creator` - The address that will receive funds if campaign succeeds
    /// * `token` - The token contract address used for pledges (e.g., native XLM wrapper)
    /// * `target_amount` - The funding goal in stroops
    /// * `deadline` - Unix timestamp for the campaign deadline
    /// * `title` - Campaign title
    /// * `description` - Campaign description
    pub fn initialize(
        env: Env,
        creator: Address,
        token: Address,
        target_amount: i128,
        deadline: u64,
        title: SorobanString,
        description: SorobanString,
    ) {
        // Ensure not already initialized
        if env.storage().instance().has(&DataKey::Initialized) {
            panic!("Campaign already initialized");
        }

        // Require creator authorization
        creator.require_auth();

        // Store campaign data
        env.storage().instance().set(&DataKey::Creator, &creator);
        env.storage().instance().set(&DataKey::Token, &token);
        env.storage()
            .instance()
            .set(&DataKey::TargetAmount, &target_amount);
        env.storage().instance().set(&DataKey::Deadline, &deadline);
        env.storage().instance().set(&DataKey::Title, &title);
        env.storage()
            .instance()
            .set(&DataKey::Description, &description);
        env.storage()
            .instance()
            .set(&DataKey::TotalRaised, &(0_i128));
        env.storage().instance().set(&DataKey::Initialized, &true);
    }

    /// Fund a campaign by pledging tokens.
    ///
    /// # Arguments
    /// * `funder` - The address of the person funding
    /// * `amount` - Amount to pledge in stroops
    pub fn fund(env: Env, funder: Address, amount: i128) {
        // Require funder authorization
        funder.require_auth();

        // Check campaign is still active
        let deadline: u64 = env.storage().instance().get(&DataKey::Deadline).unwrap();
        let current_time = env.ledger().timestamp();
        if current_time >= deadline {
            panic!("Campaign has ended");
        }

        if amount <= 0 {
            panic!("Amount must be positive");
        }

        // Transfer tokens from funder to this contract
        let token_addr: Address = env.storage().instance().get(&DataKey::Token).unwrap();
        let client = token::Client::new(&env, &token_addr);
        client.transfer(&funder, &env.current_contract_address(), &amount);

        // Update the pledge for this funder
        let pledge_key = DataKey::Pledge(funder.clone());
        let existing_pledge: i128 = env
            .storage()
            .persistent()
            .get(&pledge_key)
            .unwrap_or(0);
        env.storage()
            .persistent()
            .set(&pledge_key, &(existing_pledge + amount));

        // Update total raised
        let total_raised: i128 = env
            .storage()
            .instance()
            .get(&DataKey::TotalRaised)
            .unwrap();
        env.storage()
            .instance()
            .set(&DataKey::TotalRaised, &(total_raised + amount));
    }

    /// Withdraw funds — only the creator can call this, and only after a successful campaign.
    pub fn withdraw(env: Env) {
        let creator: Address = env.storage().instance().get(&DataKey::Creator).unwrap();
        creator.require_auth();

        let deadline: u64 = env.storage().instance().get(&DataKey::Deadline).unwrap();
        let current_time = env.ledger().timestamp();
        if current_time < deadline {
            panic!("Campaign has not ended yet");
        }

        let total_raised: i128 = env
            .storage()
            .instance()
            .get(&DataKey::TotalRaised)
            .unwrap();
        let target_amount: i128 = env
            .storage()
            .instance()
            .get(&DataKey::TargetAmount)
            .unwrap();

        if total_raised < target_amount {
            panic!("Campaign did not reach its goal");
        }

        // Transfer all funds to the creator
        let token_addr: Address = env.storage().instance().get(&DataKey::Token).unwrap();
        let client = token::Client::new(&env, &token_addr);
        client.transfer(&env.current_contract_address(), &creator, &total_raised);

        // Reset total raised to 0
        env.storage()
            .instance()
            .set(&DataKey::TotalRaised, &(0_i128));
    }

    /// Refund a backer — anyone can call this for themselves after a failed campaign.
    ///
    /// # Arguments
    /// * `funder` - The address requesting refund
    pub fn refund(env: Env, funder: Address) {
        funder.require_auth();

        let deadline: u64 = env.storage().instance().get(&DataKey::Deadline).unwrap();
        let current_time = env.ledger().timestamp();
        if current_time < deadline {
            panic!("Campaign has not ended yet");
        }

        let total_raised: i128 = env
            .storage()
            .instance()
            .get(&DataKey::TotalRaised)
            .unwrap();
        let target_amount: i128 = env
            .storage()
            .instance()
            .get(&DataKey::TargetAmount)
            .unwrap();

        if total_raised >= target_amount {
            panic!("Campaign was successful, no refunds");
        }

        // Get and clear the pledge
        let pledge_key = DataKey::Pledge(funder.clone());
        let pledge_amount: i128 = env
            .storage()
            .persistent()
            .get(&pledge_key)
            .unwrap_or(0);

        if pledge_amount <= 0 {
            panic!("No pledge found");
        }

        // Transfer tokens back to funder
        let token_addr: Address = env.storage().instance().get(&DataKey::Token).unwrap();
        let client = token::Client::new(&env, &token_addr);
        client.transfer(&env.current_contract_address(), &funder, &pledge_amount);

        // Remove the pledge
        env.storage().persistent().remove(&pledge_key);

        // Update total raised
        env.storage()
            .instance()
            .set(&DataKey::TotalRaised, &(total_raised - pledge_amount));
    }

    /// Get campaign status information.
    pub fn get_status(env: Env) -> CampaignStatus {
        let deadline: u64 = env.storage().instance().get(&DataKey::Deadline).unwrap();
        let current_time = env.ledger().timestamp();

        if current_time < deadline {
            return CampaignStatus::Active;
        }

        let total_raised: i128 = env
            .storage()
            .instance()
            .get(&DataKey::TotalRaised)
            .unwrap();
        let target_amount: i128 = env
            .storage()
            .instance()
            .get(&DataKey::TargetAmount)
            .unwrap();

        if total_raised >= target_amount {
            CampaignStatus::Successful
        } else {
            CampaignStatus::Failed
        }
    }

    /// Get the total amount raised.
    pub fn get_total_raised(env: Env) -> i128 {
        env.storage()
            .instance()
            .get(&DataKey::TotalRaised)
            .unwrap_or(0)
    }

    /// Get the target amount.
    pub fn get_target(env: Env) -> i128 {
        env.storage()
            .instance()
            .get(&DataKey::TargetAmount)
            .unwrap()
    }

    /// Get the deadline.
    pub fn get_deadline(env: Env) -> u64 {
        env.storage()
            .instance()
            .get(&DataKey::Deadline)
            .unwrap()
    }

    /// Get a specific funder's pledge amount.
    pub fn get_pledge(env: Env, funder: Address) -> i128 {
        let pledge_key = DataKey::Pledge(funder);
        env.storage()
            .persistent()
            .get(&pledge_key)
            .unwrap_or(0)
    }

    /// Get the campaign creator address.
    pub fn get_creator(env: Env) -> Address {
        env.storage()
            .instance()
            .get(&DataKey::Creator)
            .unwrap()
    }

    /// Get the token address.
    pub fn get_token(env: Env) -> Address {
        env.storage()
            .instance()
            .get(&DataKey::Token)
            .unwrap()
    }
}

#[cfg(test)]
mod test;
