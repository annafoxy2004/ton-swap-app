import { Address, beginCell, toNano } from '@ton/core';

// STON.fi Router address for testnet
const STONFI_ROUTER_ADDRESS =
  'EQB3ncyBUTjZUA5EnFKR5_EnOMI9V1tTEAAPaiU71gc4TiUt';

// Native TON address for STON.fi
const TON_ADDRESS = 'EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c';

export interface SwapParams {
  fromToken: string;
  toToken: string;
  amount: bigint;
  slippage: number;
  userAddress: string;
}

export interface SwapEstimate {
  expectedOutput: string;
  priceImpact: string;
  exchangeRate: string;
  minOutput: string;
}

/**
 * Get pool information from STON.fi API
 */
export const getPoolInfo = async (
  token0: string,
  token1: string
): Promise<Record<string, unknown> | null> => {
  try {
    // STON.fi API endpoint for testnet
    const response = await fetch(
      `https://api.ston.fi/v1/pools?token0=${token0}&token1=${token1}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch pool info');
    }

    const data = (await response.json()) as Record<string, unknown>;
    return data;
  } catch (error) {
    console.error('Failed to get pool info:', error);
    // Return mock data for testnet demo
    return null;
  }
};

/**
 * Estimate swap output amount
 */
export const estimateSwap = async (
  params: SwapParams
): Promise<SwapEstimate> => {
  try {
    const { amount, slippage } = params;

    // For demo purposes, use a simple mock calculation
    // In production, fetch real data from STON.fi API
    const mockRate = 1.0; // 1:1 for simplicity
    const expectedOutput = Number(amount) * mockRate;
    const slippageAmount = (expectedOutput * slippage) / 100;
    const minOutput = expectedOutput - slippageAmount;

    return {
      expectedOutput: expectedOutput.toString(),
      priceImpact: '0.1',
      exchangeRate: mockRate.toString(),
      minOutput: minOutput.toString(),
    };
  } catch (error) {
    console.error('Failed to estimate swap:', error);
    throw new Error('Failed to estimate swap');
  }
};

/**
 * Build swap transaction for TON Connect
 */
export const buildSwapTransaction = async (params: SwapParams) => {
  try {
    const { fromToken, toToken, amount, userAddress } = params;

    // Calculate minimum output with slippage
    const estimate = await estimateSwap(params);
    const minOutput = BigInt(estimate.minOutput);

    // Check if swapping from TON
    const isFromTon = fromToken === TON_ADDRESS;

    if (isFromTon) {
      // Swap TON to Jetton
      return buildTonToJettonSwap({
        toToken,
        amount,
        minOutput,
        userAddress,
      });
    } else {
      // Swap Jetton to TON or Jetton to Jetton
      return buildJettonSwap({
        fromToken,
        toToken,
        amount,
        minOutput,
        userAddress,
      });
    }
  } catch (error) {
    console.error('Failed to build swap transaction:', error);
    throw error;
  }
};

/**
 * Build TON to Jetton swap transaction
 */
const buildTonToJettonSwap = (params: {
  toToken: string;
  amount: bigint;
  minOutput: bigint;
  userAddress: string;
}) => {
  const { toToken, amount, minOutput, userAddress } = params;

  // Build forward payload for swap
  const forwardPayload = beginCell()
    .storeUint(0x25938561, 32) // swap op code
    .storeAddress(Address.parse(toToken)) // ask jetton address
    .storeCoins(minOutput) // min ask amount
    .storeAddress(Address.parse(userAddress)) // receiver address
    .endCell();

  return {
    validUntil: Math.floor(Date.now() / 1000) + 600, // 10 minutes
    messages: [
      {
        address: STONFI_ROUTER_ADDRESS,
        amount: amount.toString(),
        payload: forwardPayload.toBoc().toString('base64'),
      },
    ],
  };
};

/**
 * Build Jetton to Jetton/TON swap transaction
 */
const buildJettonSwap = (params: {
  fromToken: string;
  toToken: string;
  amount: bigint;
  minOutput: bigint;
  userAddress: string;
}) => {
  const { fromToken, toToken, amount, minOutput, userAddress } = params;

  // Build swap payload
  const swapPayload = beginCell()
    .storeUint(0x25938561, 32) // swap op code
    .storeAddress(Address.parse(toToken)) // ask jetton address
    .storeCoins(minOutput) // min ask amount
    .storeAddress(Address.parse(userAddress)) // receiver address
    .endCell();

  // Build jetton transfer payload
  const forwardPayload = beginCell()
    .storeUint(0xf8a7ea5, 32) // jetton transfer op code
    .storeUint(0, 64) // query id
    .storeCoins(amount) // amount
    .storeAddress(Address.parse(STONFI_ROUTER_ADDRESS)) // destination
    .storeAddress(Address.parse(userAddress)) // response destination
    .storeBit(0) // no custom payload
    .storeCoins(toNano('0.25')) // forward amount
    .storeBit(1) // forward payload in ref
    .storeRef(swapPayload)
    .endCell();

  // Get user's jetton wallet address (this should be fetched from blockchain)
  // For now, using a placeholder
  const jettonWalletAddress = fromToken;

  return {
    validUntil: Math.floor(Date.now() / 1000) + 600, // 10 minutes
    messages: [
      {
        address: jettonWalletAddress,
        amount: toNano('0.3').toString(), // Gas fee
        payload: forwardPayload.toBoc().toString('base64'),
      },
    ],
  };
};

/**
 * Parse transaction hash from TON Connect result
 */
export const parseTransactionHash = (
  result: Record<string, unknown>
): string => {
  try {
    if (result?.boc && typeof result.boc === 'string') {
      // For demo, return part of BOC as hash
      // In production, properly parse BOC cell
      return result.boc.slice(0, 32);
    }
    return '';
  } catch (error) {
    console.error('Failed to parse transaction hash:', error);
    return '';
  }
};

/**
 * Get transaction explorer URL
 */
export const getExplorerUrl = (txHash: string, isTestnet = true): string => {
  const network = isTestnet ? 'testnet' : '';
  return `https://${network ? network + '.' : ''}tonviewer.com/transaction/${txHash}`;
};

/**
 * Get wallet explorer URL to view recent transactions
 */
export const getWalletExplorerUrl = (
  address: string,
  isTestnet = true
): string => {
  const network = isTestnet ? 'testnet.' : '';
  return `https://${network}tonviewer.com/${address}`;
};
