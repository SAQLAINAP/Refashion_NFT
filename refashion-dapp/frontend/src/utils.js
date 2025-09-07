// Constants and helpers
export const NETWORK = {
  fullnode: 'https://fullnode.testnet.aptoslabs.com/v1',
  faucet: 'https://faucet.testnet.aptoslabs.com',
};

// Copy from Move.toml [addresses]
export const MODULE_ADDRESS = '0xaca0f51e5f56c216346985fa5bc0d0363eb1c18bfb0a1bb5573dfaed57f9146d';
export const MODULE_NAME = 'garment_nft';

export const MODULE_FUNC = {
  create_collection: `${MODULE_ADDRESS}::${MODULE_NAME}::create_collection`,
  mint_garment: `${MODULE_ADDRESS}::${MODULE_NAME}::mint_garment`,
  mint_discount: `${MODULE_ADDRESS}::${MODULE_NAME}::mint_discount`,
  view_get_stats: `${MODULE_ADDRESS}::${MODULE_NAME}::get_nft_stats`,
  view_collection_exists: `${MODULE_ADDRESS}::${MODULE_NAME}::collection_exists`,
};

export function formatAddress(addr) {
  if (!addr) return '';
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function shortHash(hash) {
  if (!hash) return '';
  return `${hash.slice(0, 10)}…`;
}
