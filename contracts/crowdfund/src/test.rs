#![cfg(test)]

use super::*;
use soroban_sdk::{
    testutils::{Address as _, Ledger, LedgerInfo},
    token::{StellarAssetClient, TokenClient},
    Address, Env, String as SorobanString,
};

fn create_token_contract<'a>(env: &'a Env, admin: &'a Address) -> (TokenClient<'a>, StellarAssetClient<'a>) {
    let sac = env.register_stellar_asset_contract_v2(admin.clone());
    (
        token::Client::new(env, &sac.address()),
        token::StellarAssetClient::new(env, &sac.address()),
    )
}

fn setup_campaign(
    env: &Env,
) -> (
    CrowdfundContractClient,
    Address,  // creator
    Address,  // token
    Address,  // funder1
    Address,  // funder2
) {
    let contract_id = env.register(CrowdfundContract, ());
    let client = CrowdfundContractClient::new(env, &contract_id);

    let creator = Address::generate(env);
    let funder1 = Address::generate(env);
    let funder2 = Address::generate(env);

    // Create a token
    let token_admin = Address::generate(env);
    let (token_client, sac_client) = create_token_contract(env, &token_admin);

    // Mint tokens to funders
    sac_client.mint(&funder1, &10_000_000_000); // 1000 XLM in stroops
    sac_client.mint(&funder2, &10_000_000_000);

    // Set a future deadline
    let deadline = env.ledger().timestamp() + 86400; // 24 hours

    // Initialize campaign
    client.initialize(
        &creator,
        &token_client.address,
        &1_000_000_000_i128, // target: 100 XLM
        &deadline,
        &SorobanString::from_str(env, "Test Campaign"),
        &SorobanString::from_str(env, "A test crowdfunding campaign"),
    );

    (client, creator, token_client.address, funder1, funder2)
}

#[test]
fn test_initialize() {
    let env = Env::default();
    env.mock_all_auths();

    let (client, creator, _, _, _) = setup_campaign(&env);

    assert_eq!(client.get_total_raised(), 0);
    assert_eq!(client.get_target(), 1_000_000_000);
    assert_eq!(client.get_creator(), creator);
    assert_eq!(client.get_status(), CampaignStatus::Active);
}

#[test]
fn test_fund() {
    let env = Env::default();
    env.mock_all_auths();

    let (client, _, _, funder1, funder2) = setup_campaign(&env);

    // Fund from funder1
    client.fund(&funder1, &500_000_000);
    assert_eq!(client.get_total_raised(), 500_000_000);
    assert_eq!(client.get_pledge(&funder1), 500_000_000);

    // Fund from funder2
    client.fund(&funder2, &300_000_000);
    assert_eq!(client.get_total_raised(), 800_000_000);
    assert_eq!(client.get_pledge(&funder2), 300_000_000);

    // Additional fund from funder1
    client.fund(&funder1, &200_000_000);
    assert_eq!(client.get_total_raised(), 1_000_000_000);
    assert_eq!(client.get_pledge(&funder1), 700_000_000); // 500 + 200
}

#[test]
fn test_successful_withdraw() {
    let env = Env::default();
    env.mock_all_auths();

    let (client, _, _, funder1, funder2) = setup_campaign(&env);

    // Fund to meet goal
    client.fund(&funder1, &600_000_000);
    client.fund(&funder2, &500_000_000);
    assert_eq!(client.get_total_raised(), 1_100_000_000);

    // Advance time past deadline
    let deadline = client.get_deadline();
    env.ledger().set(LedgerInfo {
        timestamp: deadline + 1,
        ..env.ledger().get()
    });

    assert_eq!(client.get_status(), CampaignStatus::Successful);

    // Creator withdraws
    client.withdraw();
    assert_eq!(client.get_total_raised(), 0);
}

#[test]
fn test_refund_failed_campaign() {
    let env = Env::default();
    env.mock_all_auths();

    let (client, _, token_addr, funder1, _) = setup_campaign(&env);

    // Fund but don't meet goal
    client.fund(&funder1, &500_000_000);
    assert_eq!(client.get_total_raised(), 500_000_000);

    // Advance time past deadline
    let deadline = client.get_deadline();
    env.ledger().set(LedgerInfo {
        timestamp: deadline + 1,
        ..env.ledger().get()
    });

    assert_eq!(client.get_status(), CampaignStatus::Failed);

    // Check funder1 balance before refund
    let token_client = token::Client::new(&env, &token_addr);
    let balance_before = token_client.balance(&funder1);

    // Funder gets refund
    client.refund(&funder1);
    
    let balance_after = token_client.balance(&funder1);
    assert_eq!(balance_after - balance_before, 500_000_000);
    assert_eq!(client.get_pledge(&funder1), 0);
}

#[test]
#[should_panic(expected = "Campaign has ended")]
fn test_fund_after_deadline() {
    let env = Env::default();
    env.mock_all_auths();

    let (client, _, _, funder1, _) = setup_campaign(&env);

    // Advance time past deadline
    let deadline = client.get_deadline();
    env.ledger().set(LedgerInfo {
        timestamp: deadline + 1,
        ..env.ledger().get()
    });

    // Should panic
    client.fund(&funder1, &100_000_000);
}

#[test]
#[should_panic(expected = "Campaign has not ended yet")]
fn test_withdraw_before_deadline() {
    let env = Env::default();
    env.mock_all_auths();

    let (client, _, _, funder1, _) = setup_campaign(&env);
    client.fund(&funder1, &1_000_000_000);

    // Should panic - deadline not reached
    client.withdraw();
}
