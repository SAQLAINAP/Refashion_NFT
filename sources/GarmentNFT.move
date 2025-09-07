module default_addr::garment_nft {
    use std::signer;
    use std::string::{Self, String};
    use std::error;
    use std::option;
    use std::vector;
    use aptos_token_objects::collection;
    use aptos_token_objects::token;
    use aptos_framework::event;

    #[test_only]
    use std::debug;

    // Resource to track collection creation status
    struct CollectionInfo has key {
        collection_name: String,
        created: bool,
    }

    // Resource to track minted NFTs for an account
    struct NFTTracker has key {
        garments_minted: u64,
        discounts_minted: u64,
    }

    // Events for tracking NFT activities
    #[event]
    struct GarmentMinted has drop, store {
        account: address,
        garment_id: u64,
        token_name: String,
    }

    #[event]
    struct DiscountMinted has drop, store {
        account: address,
        discount_percentage: u64,
        token_name: String,
    }

    #[event]
    struct CollectionCreated has drop, store {
        account: address,
        collection_name: String,
    }

    // Error constants with descriptive comments
    /// Collection already exists for this account
    const ECOLLECTION_ALREADY_EXISTS: u64 = 0;
    /// Collection has not been created yet
    const ECOLLECTION_NOT_EXISTS: u64 = 1;
    /// Invalid discount percentage (must be between 1-100)
    const EINVALID_DISCOUNT_PERCENTAGE: u64 = 2;
    /// Invalid garment ID (must be greater than 0)
    const EINVALID_GARMENT_ID: u64 = 3;

    // Constants for collection metadata
    const COLLECTION_NAME: vector<u8> = b"ReFashion Collection";
    const COLLECTION_DESCRIPTION: vector<u8> = b"Garments and Discount NFTs for sustainable fashion";
    const BASE_URI: vector<u8> = b"https://refashion.example.com";

    // View function to check if collection exists
    #[view]
    public fun collection_exists(addr: address): bool acquires CollectionInfo {
        exists<CollectionInfo>(addr) && borrow_global<CollectionInfo>(addr).created
    }

    // View function to get NFT stats for an account
    #[view]
    public fun get_nft_stats(addr: address): (u64, u64) acquires NFTTracker {
        if (!exists<NFTTracker>(addr)) {
            return (0, 0)
        };
        let tracker = borrow_global<NFTTracker>(addr);
        (tracker.garments_minted, tracker.discounts_minted)
    }

    // Create the main NFT collection with proper error handling
    public entry fun create_collection(account: &signer) acquires CollectionInfo {
        let account_addr = signer::address_of(account);
        
        // Check if collection already exists
        if (exists<CollectionInfo>(account_addr)) {
            let collection_info = borrow_global<CollectionInfo>(account_addr);
            assert!(!collection_info.created, error::already_exists(ECOLLECTION_ALREADY_EXISTS));
        };

        let collection_name = string::utf8(COLLECTION_NAME);
        
        collection::create_unlimited_collection(
            account,
            string::utf8(COLLECTION_DESCRIPTION),
            collection_name,
            option::none(),
            string::utf8(b"https://refashion.example.com/logo.png")
        );

        // Store collection info or update existing
        if (!exists<CollectionInfo>(account_addr)) {
            move_to(account, CollectionInfo {
                collection_name: copy collection_name,
                created: true,
            });
        } else {
            let collection_info = borrow_global_mut<CollectionInfo>(account_addr);
            collection_info.created = true;
        };

        // Emit collection created event
        event::emit(CollectionCreated {
            account: account_addr,
            collection_name,
        });
    }

    // Mint a Garment NFT with validation and tracking
    public entry fun mint_garment(account: &signer, garment_id: u64) 
    acquires CollectionInfo, NFTTracker {
        let account_addr = signer::address_of(account);
        
        // Validate inputs
        assert!(garment_id > 0, error::invalid_argument(EINVALID_GARMENT_ID));
        
        // Ensure collection exists
        assert!(
            exists<CollectionInfo>(account_addr) && 
            borrow_global<CollectionInfo>(account_addr).created, 
            error::not_found(ECOLLECTION_NOT_EXISTS)
        );

        let token_name = string::utf8(b"Garment #");
        string::append(&mut token_name, u64_to_string(garment_id));
        
        let uri = string::utf8(BASE_URI);
        string::append(&mut uri, string::utf8(b"/garment/"));
        string::append(&mut uri, u64_to_string(garment_id));

        token::create_named_token(
            account,
            string::utf8(COLLECTION_NAME),
            string::utf8(b"A digital garment NFT representing sustainable fashion"),
            copy token_name,
            option::none(),
            uri
        );

        // Update or create NFT tracker
        if (!exists<NFTTracker>(account_addr)) {
            move_to(account, NFTTracker {
                garments_minted: 1,
                discounts_minted: 0,
            });
        } else {
            let tracker = borrow_global_mut<NFTTracker>(account_addr);
            tracker.garments_minted = tracker.garments_minted + 1;
        };

        // Emit garment minted event
        event::emit(GarmentMinted {
            account: account_addr,
            garment_id,
            token_name,
        });
    }

    // Mint a Discount NFT with validation and tracking
    public entry fun mint_discount(account: &signer, discount_percentage: u64) 
    acquires CollectionInfo, NFTTracker {
        let account_addr = signer::address_of(account);
        
        // Validate discount percentage
        assert!(
            discount_percentage > 0 && discount_percentage <= 100, 
            error::invalid_argument(EINVALID_DISCOUNT_PERCENTAGE)
        );
        
        // Ensure collection exists
        assert!(
            exists<CollectionInfo>(account_addr) && 
            borrow_global<CollectionInfo>(account_addr).created, 
            error::not_found(ECOLLECTION_NOT_EXISTS)
        );

        let token_name = string::utf8(b"Discount ");
        string::append(&mut token_name, u64_to_string(discount_percentage));
        string::append(&mut token_name, string::utf8(b"%"));
        
        let uri = string::utf8(BASE_URI);
        string::append(&mut uri, string::utf8(b"/discount/"));
        string::append(&mut uri, u64_to_string(discount_percentage));

        token::create_named_token(
            account,
            string::utf8(COLLECTION_NAME),
            string::utf8(b"A discount voucher NFT for sustainable fashion purchases"),
            copy token_name,
            option::none(),
            uri
        );

        // Update or create NFT tracker
        if (!exists<NFTTracker>(account_addr)) {
            move_to(account, NFTTracker {
                garments_minted: 0,
                discounts_minted: 1,
            });
        } else {
            let tracker = borrow_global_mut<NFTTracker>(account_addr);
            tracker.discounts_minted = tracker.discounts_minted + 1;
        };

        // Emit discount minted event
        event::emit(DiscountMinted {
            account: account_addr,
            discount_percentage,
            token_name,
        });
    }

    // Helper function to convert u64 to string (Move doesn't have built-in u64::to_string)
    fun u64_to_string(value: u64): String {
        if (value == 0) {
            return string::utf8(b"0")
        };
        
        let buffer = vector::empty<u8>();
        while (value != 0) {
            vector::push_back(&mut buffer, ((48 + value % 10) as u8));
            value = value / 10;
        };
        vector::reverse(&mut buffer);
        string::utf8(buffer)
    }

    // Test functions
    #[test(account = @0x1)]
    public entry fun test_create_collection(account: signer) acquires CollectionInfo {
        let msg = string::utf8(b"Running test for create_collection...");
        debug::print(&msg);
        
        let addr = signer::address_of(&account);
        aptos_framework::account::create_account_for_test(addr);
        
        create_collection(&account);
        assert!(collection_exists(addr), ECOLLECTION_NOT_EXISTS);
    }

    #[test(account = @0x1)]
    public entry fun test_mint_garment(account: signer) 
    acquires CollectionInfo, NFTTracker {
        let msg = string::utf8(b"Running test for mint_garment...");
        debug::print(&msg);
        
        let addr = signer::address_of(&account);
        aptos_framework::account::create_account_for_test(addr);
        
        create_collection(&account);
        mint_garment(&account, 1);
        
        let (garments, discounts) = get_nft_stats(addr);
        assert!(garments == 1, EINVALID_GARMENT_ID);
        assert!(discounts == 0, EINVALID_GARMENT_ID);
    }

    #[test(account = @0x1)]
    public entry fun test_mint_discount(account: signer) 
    acquires CollectionInfo, NFTTracker {
        let msg = string::utf8(b"Running test for mint_discount...");
        debug::print(&msg);
        
        let addr = signer::address_of(&account);
        aptos_framework::account::create_account_for_test(addr);
        
        create_collection(&account);
        mint_discount(&account, 25);
        
        let (garments, discounts) = get_nft_stats(addr);
        assert!(garments == 0, EINVALID_DISCOUNT_PERCENTAGE);
        assert!(discounts == 1, EINVALID_DISCOUNT_PERCENTAGE);
    }

    #[test(account = @0x1)]
    #[expected_failure(abort_code = 2, location = Self)]
    public entry fun test_invalid_discount_percentage(account: signer) 
    acquires CollectionInfo, NFTTracker {
        let addr = signer::address_of(&account);
        aptos_framework::account::create_account_for_test(addr);
        
        create_collection(&account);
        mint_discount(&account, 150); // Should fail with invalid percentage
    }
}