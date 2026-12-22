export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string; id: string }
  | { type: "code"; lang: string; code: string }
  | { type: "list"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "note"; text: string };

export type CustodyModel = "non-custodial" | "embedded-wallet" | "hybrid";

export type DocPage = {
  slug: string;
  group: string;
  title: string;
  summary: string;
  custodyModel?: CustodyModel;
  custodyNote?: string;
  blocks: Block[];
};

export const API_BASE = "https://api.sivantech.online";
export const MCP_URL = "https://api.sivantech.online/mcp";
export const SUPPORT_EMAIL = "support@sivantech.online";

const p = (text: string): Block => ({ type: "p", text });
const h2 = (id: string, text: string): Block => ({ type: "h2", id, text });
const code = (lang: string, c: string): Block => ({ type: "code", lang, code: c });
const json = (v: unknown): Block => code("json", JSON.stringify(v, null, 2));
const http = (c: string): Block => code("http", c);
const list = (items: string[]): Block => ({ type: "list", items });
const table = (head: string[], rows: string[][]): Block => ({ type: "table", head, rows });
const note = (text: string): Block => ({ type: "note", text });

export const docPages: DocPage[] = [
  {
    slug: "quickstart",
    group: "Getting started",
    title: "Quickstart",
    summary: "Base URLs, your first request and the order to build in.",
    blocks: [
      table(
        ["Surface", "URL"],
        [
          ["Production API (Live + Sandbox sk_test_)", API_BASE],
          ["Staging API (isolated preview; Console live target)", "https://api-staging.sivantech.online"],
          ["MCP server", MCP_URL],
          ["Web payment app", "https://app.sivantech.online"],
          ["Partner portal", "https://partners.sivantech.online"],
          ["Agent hub", "https://agent.sivantech.online"],
          ["WhatsApp assistant", "https://wa.me/15557590137"],
          ["Telegram bot", "https://t.me/SivanAi_bot"],
        ],
      ),
      h2("integration-models", "Choose your integration model (Non-Custodial vs. Embedded Wallet)"),
      p(
        "Sivan supports two custody models. External wallets and AI agents can use cNGN rails immediately with zero Sivan user wallets, while embedded-wallet rails operate on verified Sivan user accounts.",
      ),
      table(
        ["API Rail", "Custody Model", "Wallet Requirement", "Auth"],
        [
          ["cNGN Bank Payouts (/cngn-payouts)", "Non-Custodial (BYOW)", "Any Celo wallet (no Sivan wallet needed)", "Bearer sk_live_..."],
          ["cNGN Utilities & Crypto Bills (/cngn-utilities)", "Non-Custodial (BYOW) or Embedded Wallet", "Any external wallet (cNGN or USDC/USDT intents) or Sivan wallet", "X-Sivan-Api-Key or Bearer <USER_JWT>"],
          ["Agent Protocols (/agent-protocols)", "Non-Custodial (BYOW)", "External agent wallet on Celo", "On-chain / x402"],
          ["Partner Ramp API (/partner-ramp-api)", "Non-Custodial (BYOW) or Embedded Wallet", "External wallet (fundingMode: external_wallet) or Sivan user", "X-Sivan-Api-Key"],
          ["Cross-Chain USDC CCTP V2 (/cross-chain-usdc)", "Non-Custodial (BYOW) or Embedded Wallet", "External wallet (/api/v1/partner/cctp/*) or Sivan wallet", "X-Sivan-Api-Key or Bearer <USER_JWT>"],
          ["Wallets, Balances, Transfers, Crypto Bills & Agreements", "Embedded Sivan Wallet", "Sivan user account + Withdrawal PIN", "Bearer <USER_JWT> or sk_live_..."],
        ],
      ),
      h2("sdk", "1. Install the official SDK (@sivanai/sdk)"),
      p(
        "Use the zero-dependency Node.js and TypeScript SDK for Non-Custodial Ramp, Partner CCTP V2, Crypto Utilities, cNGN Rails, Embedded Wallets and WhatsApp Flows, or call the REST API directly with curl.",
      ),
      code("bash", "npm install @sivanai/sdk"),
      code(
        "ts",
        `import { SivanClient } from "@sivanai/sdk";

const sivan = new SivanClient({
  secretKey: process.env.SIVAN_SECRET_KEY!, // sk_test_... or sk_live_...
  webhookSecret: process.env.SIVAN_WEBHOOK_SECRET,
});

// Example: non-custodial USDC off-ramp quote (no Sivan user wallet needed)
const quote = await sivan.ramp.createQuote({
  fundingMode: "external_wallet",
  direction: "offramp",
  network: "base",
  sourceCurrency: "USDC",
  destinationCurrency: "NGN",
  sourceAmount: "50.00",
});`,
      ),
      h2("keys", "2. Get an API key"),
      p(
        "Partner access is provisioned through Sivan onboarding. Email support@sivantech.online to request keys. Test keys start with sk_test_ and never move real funds. Live keys start with sk_live_.",
      ),
      h2("request", "3. Send a REST request"),
      code(
        "bash",
        `curl ${API_BASE}/api/v1/developer/balance/usr_dev_12345 \\
  -H "X-Sivan-Api-Key: sk_test_..."`,
      ),
      json({
        userId: "usr_dev_12345",
        totalUsdc: 100.0,
        breakdown: { base: 25.0, arbitrum: 25.0, stellar: 25.0, solana: 25.0, celo: 0.0 },
        currency: "USD",
      }),
      h2("next", "3. Build in this order"),
      list([
        "Provision self-custodied embedded wallets with POST /api/users/:userId/wallets.",
        "Fund wallets with a NUBAN virtual account or a direct stablecoin deposit.",
        "Move native USDC across chains with Circle CCTP V2 and Circle Paymaster v0.8.",
        "Pay Nigerian banks and utilities via Naira off-ramps, cNGN rails, or the Partner Ramp API.",
        "Protect milestone work with Service Agreements and listen for signed webhooks.",
      ]),
    ],
  },
  {
    slug: "authentication",
    group: "Getting started",
    title: "Authentication",
    summary: "Secret keys, user JWTs and idempotency headers.",
    blocks: [
      p("Keep secret keys on your server. Never ship them in a browser or mobile app."),
      table(
        ["Header", "Used by", "Value"],
        [
          [
            "Authorization",
            "cNGN, embedded wallet and agreement APIs",
            "Bearer sk_test_... or sk_live_...",
          ],
          ["Authorization", "End-user scoped endpoints", "Bearer <USER_JWT>"],
          ["X-Sivan-Api-Key", "/api/v1/developer endpoints", "sk_test_... or sk_live_..."],
          ["X-Idempotency-Key", "Every request that changes state", "A unique UUID v4"],
          [
            "x-sivan-identity-link-secret",
            "Telegram identity linking",
            "Your identity link secret",
          ],
        ],
      ),
      table(
        ["Prefix", "Mode", "Moves real funds"],
        [
          ["sk_test_", "Sandbox", "No"],
          ["sk_live_", "Live", "Yes"],
        ],
      ),
      note(
        "Retry a timed out request with the same X-Idempotency-Key. Sivan returns the original result instead of acting twice.",
      ),
      h2("partner-switches", "Per-API switches, KYB live gate & error codes"),
      p(
        "Every partner account has independent ON/OFF switches in Sandbox and Live environments across WhatsApp Checkout Flows (flowsCheckout), Partner Ramp On-Ramp (rampOnramp), Partner Ramp Off-Ramp (rampOfframp), cNGN Bank Payouts (cngnPayouts), cNGN Utilities (cngnUtilities), Partner USDC/USDT Utilities (cryptoUtilities), Agent/Developer Gateway (agentGateway), and Outbound Webhooks (webhooksOutbound). Live production keys require KYB approval.",
      ),
      table(
        ["HTTP / Code", "Meaning", "Action"],
        [
          ["403 API_DISABLED_FOR_PARTNER", "Specific API or ramp direction (onramp/offramp) is turned off for this partner", "Inspect enabled switches in Partner Portal or contact support@sivantech.online"],
          ["403 LIVE_ACCESS_REQUIRED", "Live sk_live_ key used before KYB Live approval or while Live is disabled", "Request Live Access in Partner Portal or use sk_test_ keys"],
          ["403 PARTNER_SUSPENDED", "Partner account is suspended or deactivated across all rails", "Contact support@sivantech.online"],
          ["403 PARTNER_DIRECTION_FORBIDDEN", "Partner Ramp policy allows only onramp or only offramp", "Request direction approval from Sivan Admin"],
        ],
      ),
    ],
  },
  {
    slug: "service-agreements",
    group: "Core API",
    title: "Service Agreements",
    custodyModel: "embedded-wallet",
    custodyNote: "Requires authenticated Sivan user accounts for buyer and seller.",
    summary: "Lock buyer funds and release them milestone by milestone.",
    blocks: [
      p(
        "A Service Agreement holds the buyer's payment in an on-chain Claim Vault until the agreed work is delivered. Buyers pay a quoted USDC service fee shown prior to funding (typically 1.5% depending on corridor and tier).",
      ),
      h2("create", "Create an agreement"),
      http(`POST /api/agreements
Authorization: Bearer <TOKEN>
Content-Type: application/json`),
      json({
        buyerUserId: "usr_10ed27f0-7ff2-4228-b45c-70a327d9b3c8",
        sellerUserId: "usr_b1d36f5b-9e1d-4d72-918a-c0484310c6bc",
        title: "Mobile App UI Design",
        description: "Two 50% milestones for wireframes and high-fidelity prototype",
        amountUsdc: 20,
        currency: "USDC",
        network: "solana",
        deadlineDays: 7,
      }),
      p("Response 201 Created. The agreement starts in pending_payment."),
      json({
        id: "agr_94f8a2e1",
        title: "Mobile App UI Design",
        amountUsdc: 20,
        currency: "USDC",
        network: "solana",
        status: "pending_payment",
        deadlineDays: 7,
        createdAt: "2026-09-03T14:45:00.000Z",
      }),
      h2("fund", "Fund the agreement"),
      http(`POST /api/agreements/agr_94f8a2e1/fund
Authorization: Bearer <TOKEN>`),
      json({ network: "solana" }),
      json({
        id: "agr_94f8a2e1",
        status: "funded",
        fundedAt: "2026-09-03T14:46:12.000Z",
        deliveryDueAt: "2026-09-10T14:46:12.000Z",
      }),
      p(
        "To fund from a user's Sivan wallet balance instead, call POST /api/users/:userId/balance/fund-agreement with agreementId, amount and currency. The agreement moves to IN_PROGRESS.",
      ),
      h2("release", "Release a milestone"),
      http(`POST /api/agreements/agr_94f8a2e1/release
Authorization: Bearer <TOKEN>`),
      json({ milestoneIndex: 0 }),
      json({ id: "agr_94f8a2e1", status: "released", releasedAt: "2026-09-03T14:50:00.000Z" }),
      h2("developer", "Developer gateway variant"),
      p(
        "The /api/v1/developer gateway offers the same flow with an inspection window and a deposit address.",
      ),
      http(`POST /api/v1/developer/agreements
X-Sivan-Api-Key: sk_test_...`),
      json({
        title: "Machine Learning Model Evaluation",
        buyerUserId: "usr_agent_buyer",
        sellerUserId: "usr_freelancer_seller",
        sellerAddress: "0xcebA9300f2b948710d2653dD7B07f33A8B32118C",
        network: "celo",
        currency: "USDC",
        amount: 50.0,
        inspectionWindowDays: 3,
      }),
      json({
        success: true,
        agreementId: "SIV-772901-CELO",
        status: "PENDING_PAYMENT",
        amount: 50.0,
        network: "celo",
        paymentInstruction: {
          depositAddress: "0x4b7f...",
          qrCode: "https://api.sivantech.online/qr/...",
        },
      }),
      http(`POST /api/v1/developer/settle
X-Sivan-Api-Key: sk_test_...`),
      json({
        agreementId: "SIV-772901-CELO",
        actor: "usr_agent_buyer",
        releaseNotes: "Agent verified dataset quality and milestone completion",
      }),
      json({
        success: true,
        agreementId: "SIV-772901-CELO",
        status: "RELEASED",
        releasedAmount: 49.5,
        feeDeducted: 0.5,
        settlementTxHash: "0x9876543210fedcba...",
        explorerUrl: "https://celoscan.io/tx/0x9876543210fedcba...",
      }),
    ],
  },
  {
    slug: "transfers",
    group: "Core API",
    title: "Transfers",
    custodyModel: "embedded-wallet",
    custodyNote: "Debits an authenticated Sivan user wallet with Withdrawal PIN authorization.",
    summary: "Send stablecoins on any supported chain, or move balance between Sivan users.",
    blocks: [
      h2("onchain", "On-chain transfer"),
      p("Sivan sponsors gas, so you never hold ETH, SOL, XLM or CELO."),
      http(`POST /api/v1/developer/transfers
X-Sivan-Api-Key: sk_live_...
X-Idempotency-Key: 3f1c...`),
      json({
        userId: "usr_dev_12345",
        destinationAddress: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
        network: "stellar",
        asset: "usdc",
        amount: 25.0,
        memo: "Agent task payout #449",
      }),
      json({
        success: true,
        transferId: "tx_stl_99a8b7c6",
        txHash: "a1b2c3d4e5f6...",
        network: "stellar",
        asset: "usdc",
        amount: 25.0,
        feeSponsored: true,
        explorerUrl: "https://stellar.expert/explorer/public/tx/a1b2c3d4e5f6...",
      }),
      h2("internal", "Internal wallet transfer"),
      p("Moves spendable balance between two Sivan users instantly, with no gas."),
      http(`POST /api/users/:userId/balance/transfers
Authorization: Bearer <TOKEN>`),
      json({
        recipientPhone: "2348099887766",
        amount: 5000,
        currency: "NGN",
        narration: "Payment for freelance writing",
      }),
      json({
        success: true,
        transferId: "trf_b8a912e",
        amount: 5000,
        currency: "NGN",
        status: "COMPLETED",
      }),
    ],
  },
  {
    slug: "cross-chain-usdc",
    group: "Core API",
    title: "Cross-Chain USDC (CCTP V2)",
    custodyModel: "hybrid",
    custodyNote: "Supports both Non-Custodial external wallets (/api/v1/partner/cctp/*) and authenticated Sivan embedded wallets (/api/cctp/*).",
    summary:
      "Move native USDC across Base, Arc, Arbitrum, Polygon, Solana, Stellar and Starknet with Circle CCTP V2, Circle Paymaster v0.8 and Circle Forwarding.",
    blocks: [
      p(
        "Sivan routes native USDC 1:1 across chains using Circle CCTP V2 with zero wrapped-bridge liquidity risk. On Base, Arbitrum and Polygon, Sivan executes the fee transfer, USDC approval and depositForBurnWithHook atomically in one gasless ERC-4337 UserOperation via Circle Paymaster v0.8 (EIP-7702, 0x0578cFB241215b77442a541325d6A4E6dFE700Ec) with $0 ETH required. Circle Forwarding automatically mints native USDC on EVM destinations including Arc Mainnet.",
      ),
      table(
        ["Network", "Circle Domain", "USDC Decimals", "Mint Delivery"],
        [
          ["Base", "6", "6", "Circle Forwarding (live fee at quote)"],
          ["Arc", "26", "6 (native)", "Circle Forwarding (live fee at quote)"],
          ["Arbitrum", "3", "6", "Circle Forwarding (live fee at quote)"],
          ["Polygon", "7", "6", "Circle Forwarding (live fee at quote)"],
          ["Solana", "5", "6", "Privy sponsored mint"],
          ["Stellar", "27", "7", "Sivan relayer (CctpForwarder hook)"],
          ["Starknet", "25", "6", "Sivan relayer"],
        ],
      ),
      h2("routes", "1. List live routes"),
      p(
        "Query live availability, active networks, mint delivery mechanisms and the current Sivan fee percentage (0.25%). No authentication required.",
      ),
      http(`GET /api/cctp/routes`),
      json({
        enabled: true,
        networkMode: "mainnet",
        feePercent: 0.25,
        chains: [
          {
            chain: "base",
            displayName: "Base",
            domain: 6,
            usdcDecimals: 6,
            mintMechanism: "forwarding",
            destinationFeeUsd: "quoted_live",
            availableOnThisNetwork: true,
          },
          {
            chain: "arc",
            displayName: "Arc",
            domain: 26,
            usdcDecimals: 6,
            mintMechanism: "forwarding",
            destinationFeeUsd: "quoted_live",
            availableOnThisNetwork: true,
          },
          {
            chain: "arbitrum",
            displayName: "Arbitrum",
            domain: 3,
            usdcDecimals: 6,
            mintMechanism: "forwarding",
            destinationFeeUsd: "quoted_live",
            availableOnThisNetwork: true,
          },
          {
            chain: "polygon",
            displayName: "Polygon",
            domain: 7,
            usdcDecimals: 6,
            mintMechanism: "forwarding",
            destinationFeeUsd: "quoted_live",
            availableOnThisNetwork: true,
          },
          {
            chain: "solana",
            displayName: "Solana",
            domain: 5,
            usdcDecimals: 6,
            mintMechanism: "privy_sponsored",
            destinationFeeUsd: "0.010000",
            availableOnThisNetwork: true,
          },
          {
            chain: "stellar",
            displayName: "Stellar",
            domain: 27,
            usdcDecimals: 7,
            mintMechanism: "sivan_relayer",
            destinationFeeUsd: "0.010000",
            availableOnThisNetwork: true,
          },
          {
            chain: "starknet",
            displayName: "Starknet",
            domain: 25,
            usdcDecimals: 6,
            mintMechanism: "sivan_relayer",
            destinationFeeUsd: "0.010000",
            availableOnThisNetwork: true,
          },
        ],
      }),
      h2("quote", "2. Create a live quote"),
      p(
        "Quotes price the 0.25% Sivan fee alongside Circle's live Forwarding fee and expire after 10 minutes. Pass an optional destinationAddress to deliver to any external wallet on the destination chain; omit it to deliver to the user's own Sivan wallet.",
      ),
      http(`POST /api/cctp/quotes
Authorization: Bearer <USER_JWT>
Content-Type: application/json`),
      json({
        userId: "usr_500e66c2-4552-4e00-82ea-15dd2dcf995c",
        sourceChain: "base",
        destinationChain: "arc",
        amount: "1.00",
        destinationAddress: "0x3a65c3B12C9670e439ed2ac979DFadA1360E8866",
      }),
      json({
        id: "cctpq_0db1d04a-8ae3-4071-9314-a2181b6c9301",
        sourceChain: "base",
        destinationChain: "arc",
        sourceAmount: "1.000000",
        destinationAmount: "0.980303",
        fees: {
          sivanFeeUsd: "0.002500",
          destinationFeeUsd: "0.017197",
          totalFeeUsd: "0.019697",
          feePercent: "0.2500",
        },
        status: "quote_created",
        expiresAt: "2026-12-15T07:05:32.000Z",
      }),
      h2("accept", "3. Authorize with Withdrawal PIN"),
      p(
        "Consumes the quote once under the user's 6-digit Withdrawal PIN, validates the source wallet and immutably binds mintRecipient, amount and destination domain into the transfer.",
      ),
      http(`POST /api/cctp/transfers
Authorization: Bearer <USER_JWT>
Content-Type: application/json`),
      json({
        userId: "usr_500e66c2-4552-4e00-82ea-15dd2dcf995c",
        quoteId: "cctpq_0db1d04a-8ae3-4071-9314-a2181b6c9301",
        pin: "123456",
      }),
      json({
        id: "cctptr_0db1d04a-8ae3-4071-9314-a2181b6c9301",
        status: "pending_user_signature",
        sourceChain: "base",
        destinationChain: "arc",
        sourceAmount: "1.000000",
        destinationAmount: "0.980303",
        destinationAddress: "0x3a65c3B12C9670e439ed2ac979DFadA1360E8866",
      }),
      h2("execute", "4. Execute atomic gasless burn"),
      p(
        "Executes the prepared burn server-side for Base, Arbitrum, Polygon (atomic Circle Paymaster v0.8 UserOperation), Arc (native USDC gas) and Starknet (AVNU paymaster). Returns the confirmed source burn hash and advances the transfer to awaiting_attestation.",
      ),
      http(`POST /api/cctp/transfers/cctptr_0db1d04a-8ae3-4071-9314-a2181b6c9301/execute
Authorization: Bearer <USER_JWT>
Content-Type: application/json`),
      json({ userId: "usr_500e66c2-4552-4e00-82ea-15dd2dcf995c" }),
      json({
        id: "cctptr_0db1d04a-8ae3-4071-9314-a2181b6c9301",
        status: "awaiting_attestation",
        burnTxHash: "0x233181c0d5319279eff9177c61d151935e8494f38bc4bbcbcba6e799a875f679",
      }),
      h2("refresh", "5. Track Circle attestation and destination mint"),
      p(
        "Queries Circle Iris and updates the transfer once Circle Forwarding delivers the native USDC mint on the destination chain. Safe to poll idempotently.",
      ),
      http(`POST /api/cctp/transfers/cctptr_0db1d04a-8ae3-4071-9314-a2181b6c9301/refresh
Authorization: Bearer <USER_JWT>
Content-Type: application/json`),
      json({ userId: "usr_500e66c2-4552-4e00-82ea-15dd2dcf995c" }),
      json({
        id: "cctptr_0db1d04a-8ae3-4071-9314-a2181b6c9301",
        status: "completed",
        burnTxHash: "0x233181c0d5319279eff9177c61d151935e8494f38bc4bbcbcba6e799a875f679",
        destinationTxHash: "0x27b503adda652ae6843721536b7a53b69f0a22130106c658b5986482ea75af68",
        completedAt: "2026-12-15T07:14:33.878Z",
      }),
      note(
        "Verified live on mainnet (December 15, 2026): Base burn 0x233181c0d5319279eff9177c61d151935e8494f38bc4bbcbcba6e799a875f679 (BaseScan) -> Arc auto-mint 0x27b503adda652ae6843721536b7a53b69f0a22130106c658b5986482ea75af68 (ArcScan) with Circle Paymaster v0.8 and Circle Forwarding.",
      ),
      h2("partner-cctp-byow", "6. Non-Custodial Partner CCTP V2 API (External Wallets)"),
      p(
        "External Web3 wallets (MetaMask, Privy, Safe, Turnkey, Phantom) and partner backends can bridge native USDC without creating a Sivan user wallet or Withdrawal PIN. Sivan quotes exact BigInt micro-USD amounts, returns ABI-encoded unsigned EVM approvalTx and burnTx payloads (plus structured instructions for Solana, Stellar and Starknet), verifies Circle Iris MessageSent destination binding, and relays mints.",
      ),
      http(`POST /api/v1/partner/cctp/quotes
X-Sivan-Api-Key: sk_test_...
Content-Type: application/json`),
      json({
        sourceChain: "base",
        destinationChain: "arbitrum",
        amountUsdc: "100.00",
        sourceAddress: "0x1111111111111111111111111111111111111111",
        destinationAddress: "0x2222222222222222222222222222222222222222",
        fastTransfer: true,
      }),
      p("Response 201 Created."),
      json({
        data: {
          quoteId: "pcctpq_9a1b2c3d",
          sourceChain: "base",
          destinationChain: "arbitrum",
          amountMicros: "100000000",
          sivanFeeMicros: "250000",
          circleFeeMicros: "10000",
          estimatedNetMintMicros: "99690000",
          mintMechanism: "forwarding",
          expiresAt: "2026-12-22T05:10:00.000Z",
        },
      }),
      http(`POST /api/v1/partner/cctp/transfers
X-Sivan-Api-Key: sk_test_...
Idempotency-Key: cctp-order-001
Content-Type: application/json`),
      json({ quoteId: "pcctpq_9a1b2c3d" }),
      p("Response 201 Created."),
      json({
        data: {
          transferId: "pcctptx_8f7e6d5c",
          status: "AWAITING_USER_BURN",
          sourceChain: "base",
          destinationChain: "arbitrum",
          unsignedPayload: {
            chainType: "evm",
            approvalTx: { to: "0x036CbD53842c5426634e7929541eC2318f3dCF7e", data: "0x095ea7b3...", value: "0x0", chainId: 84532 },
            burnTx: { to: "0x8FE6B999Dc680CcFDD5Bf7EB0974218be2542DAA", data: "0x761a588a...", value: "0x0", chainId: 84532 },
          },
        },
        idempotentReplay: false,
      }),
      p(
        "After your external wallet signs and broadcasts approvalTx and burnTx, submit the source burn hash:",
      ),
      http(`POST /api/v1/partner/cctp/transfers/:id/submit-burn
X-Sivan-Api-Key: sk_test_...
Content-Type: application/json`),
      json({ burnTxHash: "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd" }),
      p("Response 200 OK."),
      json({
        data: {
          transferId: "pcctptx_8f7e6d5c",
          status: "MINTED",
          burnTxHash: "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
          mintTxHash: "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
          attestationStatus: "complete",
        },
      }),
      p(
        "Poll GET /api/v1/partner/cctp/transfers/:id or consume signed webhooks (cctp.burn_verified, cctp.attested, cctp.minted). Transient Circle Iris outages never mark burned funds as failed.",
      ),
    ],
  },
  {
    slug: "partner-ramp-api",
    group: "Core API",
    title: "Partner Ramp API",
    custodyModel: "hybrid",
    custodyNote: "Supports Non-Custodial external wallet off-ramps (fundingMode: external_wallet) and Sivan embedded-wallet on-ramp/off-ramp flows.",
    summary:
      "Embed NGN and stablecoin on-ramps and off-ramps with configurable partner fees and earnings tracking.",
    blocks: [
      p(
        "The Partner Ramp API lets external apps, wallets, and AI platforms embed Sivan on-ramp and off-ramp flows using X-Sivan-Api-Key authentication. Partners configure approved corridors, scopes, and fee models in the Sivan Admin Hub and track earnings in NGN, USDC, or USDT.",
      ),
      h2("capabilities", "1. Inspect partner capabilities and scopes"),
      http(`GET /api/v1/partner/capabilities
X-Sivan-Api-Key: sk_live_...`),
      json({
        environment: "live",
        status: "approved",
        rampEnabled: true,
        allowedDirections: ["onramp", "offramp"],
        allowedCorridors: ["NGN"],
        feeModel: "hybrid",
        payoutCurrency: "USDC",
      }),
      h2("sessions", "2. Create a customer session"),
      p(
        "Bind your platform's externalCustomerRef to a verified Sivan user before quoting or submitting ramp orders.",
      ),
      http(`POST /api/v1/partner/customer-sessions
X-Sivan-Api-Key: sk_live_...
Content-Type: application/json`),
      json({
        externalCustomerRef: "cust_app_8841",
        sivanUserId: "usr_500e66c2-4552-4e00-82ea-15dd2dcf995c",
        ttlSeconds: 1800,
      }),
      p("Response 201 Created."),
      json({
        data: {
          sessionId: "prs_019283",
          externalCustomerRef: "cust_app_8841",
          customerId: "usr_500e66c2-4552-4e00-82ea-15dd2dcf995c",
          status: "active",
          expiresAt: "2026-12-16T08:00:00.000Z",
        },
      }),
      h2("eligibility", "3. Check customer eligibility"),
      http(`GET /api/v1/partner/customers/:id/eligibility
X-Sivan-Api-Key: sk_live_...`),
      json({
        data: {
          customerId: "usr_500e66c2-4552-4e00-82ea-15dd2dcf995c",
          eligible: true,
          kycStatus: "kyc_approved",
          hasWithdrawalPin: true,
          allowedCorridors: ["NGN"],
        },
      }),
      h2("quotes", "4. Quote and execute a ramp order"),
      p(
        "Create a quote specifying direction (onramp or offramp), sourceCurrency, destinationCurrency, and sourceAmount, then submit the order using quoteId and customerId with an Idempotency-Key header.",
      ),
      http(`POST /api/v1/partner/ramp/quotes
X-Sivan-Api-Key: sk_live_...
Content-Type: application/json`),
      json({
        customerId: "usr_500e66c2-4552-4e00-82ea-15dd2dcf995c",
        direction: "offramp",
        sourceCurrency: "USDC",
        destinationCurrency: "NGN",
        sourceAmount: "10.00",
        network: "base",
      }),
      p("Response 201 Created."),
      json({
        data: {
          quoteId: "prq_0192ab",
          quoteDigest: "9c8d7e6f5a4b3c2d1e0f9c8d7e6f5a4b3c2d1e0f9c8d7e6f5a4b3c2d1e0f9c8d",
          direction: "offramp",
          corridor: "NGN",
          sourceCurrency: "USDC",
          destinationCurrency: "NGN",
          network: "base",
          sourceAmount: "10.00",
          netDestinationAmount: "14500.00",
          exchangeRate: "1465.00",
          expiresAt: "2026-12-16T07:45:00.000Z",
        },
      }),
      http(`POST /api/v1/partner/ramp/orders
X-Sivan-Api-Key: sk_live_...
Idempotency-Key: 9b2c1a40-1122-4455-8899-aabbccddeeff
Content-Type: application/json`),
      json({
        quoteId: "prq_0192ab",
        customerId: "usr_500e66c2-4552-4e00-82ea-15dd2dcf995c",
      }),
      p("Response 201 Created."),
      json({
        data: {
          orderId: "pro_0192cd",
          quoteId: "prq_0192ab",
          status: "PROCESSING",
          corridor: "NGN",
          netDestinationAmount: "14500.00",
        },
        idempotentReplay: false,
      }),
      h2("earnings", "5. Track status and partner earnings"),
      http(`GET /api/v1/partner/ramp/orders/:id
X-Sivan-Api-Key: sk_live_...`),
      json({
        data: {
          orderId: "pro_0192cd",
          status: "COMPLETED",
          corridor: "NGN",
          netDestinationAmount: "14500.00",
          settlementRail: "NIBSS_NIP",
        },
      }),
      http(`GET /api/v1/partner/earnings
X-Sivan-Api-Key: sk_live_...`),
      json({
        data: {
          feeModel: "hybrid",
          totalsByCurrency: { NGN: "12500.00", USDC: "18.50" },
          entries: [],
        },
      }),
      h2("non-custodial-offramp", "6. Non-Custodial External Wallet Off-Ramps (BYOW)"),
      p(
        "Pass fundingMode: external_wallet to off-ramp USDC or USDT directly from your user's own wallet on Base, Celo, Arbitrum, Polygon, Solana or Stellar without creating a Sivan user account or Withdrawal PIN. Every deposit is verified in exact BigInt minor units with cross-endpoint (network, txHash, logIndex) replay protection.",
      ),
      http(`POST /api/v1/partner/ramp/quotes
X-Sivan-Api-Key: sk_test_...
Content-Type: application/json`),
      json({
        fundingMode: "external_wallet",
        direction: "offramp",
        network: "base",
        sourceCurrency: "USDC",
        destinationCurrency: "NGN",
        sourceAmount: "50.00",
        externalCustomerRef: "wallet_user_42",
      }),
      http(`POST /api/v1/partner/ramp/orders
X-Sivan-Api-Key: sk_test_...
Idempotency-Key: nc-offramp-001
Content-Type: application/json`),
      json({
        quoteId: "pqt_0192ab",
        fundingMode: "external_wallet",
        destination: {
          bankCode: "058",
          accountNumber: "0123456789",
          accountName: "ADA OKAFOR",
        },
        refundAddress: "0x2222222222222222222222222222222222222222",
      }),
      p(
        "Returns status awaiting_funding with fundingInstructions (depositAddress, tokenContract, expectedAmountRaw, expiresAt). After broadcasting the transfer from your external wallet, confirm it:",
      ),
      http(`POST /api/v1/partner/ramp/orders/:id/confirm
X-Sivan-Api-Key: sk_test_...
Content-Type: application/json`),
      json({ txHash: "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" }),
      p("Response 200 OK."),
      json({
        data: {
          orderId: "pord_0192cd",
          status: "completed",
          corridor: "NGN",
          sourceCurrency: "USDC",
          destinationCurrency: "NGN",
          destinationAmount: "74250.00",
        },
      }),
      note(
        "Refund and failure safety: PAYOUT_UNKNOWN holds safely for authoritative bank reconciliation and never auto-refunds on timeout. Authoritative payout failures or reversals trigger an exact on-chain refund to refundAddress (or verified senderWallet) with zero partial refunds.",
      ),
      h2("whatsapp-checkout", "7. WhatsApp Meta Checkout Flows"),
      p(
        "Dispatch an interactive WhatsApp checkout flow with an optional dedicated NUBAN virtual account directly to a customer's WhatsApp. Requires flowsCheckout enabled for your partner environment.",
      ),
      http(`POST /api/v1/business/flows/dispatch
Authorization: Bearer sk_test_...
Content-Type: application/json`),
      json({
        customerPhone: "+2348012345678",
        customerName: "Ada Okafor",
        amountNgn: 15000,
        currency: "NGN",
        includeVirtualAccount: true,
      }),
      json({
        success: true,
        merchant: {
          id: "b2b_merch_01",
          name: "Acme Commerce",
        },
        flow: {
          reference: "SIV_FLOW_9012",
          status: "PENDING",
          customerPhone: "+2348012345678",
          amountNgn: 15000,
          dedicatedAccountNumber: "9012345678",
          dedicatedBankName: "Wema Bank",
          checkoutUrl: "https://app.sivantech.online/checkout/SIV_FLOW_9012",
        },
      }),
    ],
  },
  {
    slug: "balances",
    group: "Core API",
    title: "Balances",
    custodyModel: "embedded-wallet",
    custodyNote: "Reads unified balances for a provisioned Sivan user account.",
    summary: "Unified spendable balances across chains and fiat ledgers.",
    blocks: [
      http(`GET /api/balances/unified
Authorization: Bearer <TOKEN>`),
      json({
        data: {
          totalSpendableUsdc: "45.00",
          balances: [
            { chain: "arbitrum", asset: "usdc", spendable: "25.00", cluster: "mainnet" },
            { chain: "solana", asset: "usdc", spendable: "20.00", cluster: "mainnet" },
            { chain: "celo", asset: "usdm", spendable: "0.00", cluster: "mainnet" },
          ],
          wallets: [
            { chain: "arbitrum", address: "0x4a1A9cf30A86b2b333D1a743181aAE71a50BAFBc" },
            { chain: "solana", address: "Grj8tUheEicPLjBB3XVFFCnwx2iUQCuR9MshiXku92cL" },
          ],
        },
      }),
      h2("fiat", "Fiat and crypto together"),
      http(`GET /api/v1/developer/balance/:userId
X-Sivan-Api-Key: sk_test_...`),
      json({
        userId: "usr_9921_alpha",
        totalUsdValue: 35.5,
        fiat: { ngnBalance: 18500, kesBalance: 0, ghsBalance: 0 },
        crypto: [{ chain: "solana", asset: "USDC", balance: 25.5 }],
      }),
      note("Show Naira with the ₦ prefix in your UI, for example ₦18,500."),
    ],
  },
  {
    slug: "cngn-payouts",
    group: "cNGN rails",
    title: "Bank payouts",
    custodyModel: "non-custodial",
    custodyNote: "Send cNGN from any Celo wallet. No Sivan user wallet required.",
    summary: "Turn cNGN on Celo into Naira in any Nigerian bank account.",
    blocks: [
      p(
        "Sivan verifies the recipient's account name before you send any crypto, then pays out over NIBSS / NIP. Payouts typically settle in under 1 to 2 minutes.",
      ),
      h2("create", "1. Create a payout intent"),
      http(`POST /api/v1/cngn/payout-intents
Authorization: Bearer sk_live_...`),
      json({ cngnAmount: 2000, accountNumber: "7061547699", bankCode: "100004", bankName: "OPay" }),
      list([
        "cngnAmount: gross cNGN. Tier 1 pilot range is ₦2,000 to ₦50,000.",
        "accountNumber: 10-digit NUBAN.",
        "bankCode or bankName: for example 120003 for MoMo PSB or 100004 for OPay.",
      ]),
      json({
        status: "ok",
        intent: {
          id: "cngn_...",
          environment: "live",
          status: "AWAITING_CNGN",
          treasuryWallet: "0x46eFfe0409BFE99b0435e7bb7219DC6586612345",
          expectedCngnRaw: "2000000000",
          grossNgn: 2000,
          unifiedFeeNgn: 150,
          netPayoutNgn: 1850,
          accountName: "JONATHAN BENJAMIN HART",
          expiresAt: "...",
        },
      }),
      h2("confirm", "2. Send cNGN and confirm"),
      p(
        "Send exactly expectedCngnRaw (6 decimals) of cNGN, contract 0xF6829D7393dAe24509eb1E52eE8e572e2E271a4f on Celo Mainnet, to intent.treasuryWallet. Then confirm with the transaction hash.",
      ),
      http(`POST /api/v1/cngn/payout-intents/{id}/confirm
Authorization: Bearer sk_live_...`),
      json({ celoTxHash: "0x..." }),
      list([
        "Sivan checks the Celo Transfer event to its treasury.",
        "A lock on (celo_tx_hash, celo_log_index) stops one transfer being redeemed twice.",
        "The Naira payout goes out once, through Nomba or 9PSB.",
      ]),
      json({
        status: "ok",
        intent: {
          id: "cngn_...",
          status: "PAYOUT_PENDING_CONFIRMATION",
          netPayoutNgn: 1850,
          celoTxHash: "0x...",
        },
      }),
      h2("status", "3. Track status"),
      http(`GET /api/v1/cngn/payout-intents/{id}
Authorization: Bearer sk_live_...`),
      json({
        status: "ok",
        intent: {
          id: "cngn_...",
          status: "COMPLETED",
          netPayoutNgn: 1850,
          accountName: "JONATHAN BENJAMIN HART",
          settlementRail: "NIBSS_NIP",
        },
      }),
      table(
        ["Status", "Meaning"],
        [
          ["AWAITING_CNGN", "Intent created, waiting for the on-chain transfer"],
          ["PAYOUT_PENDING_CONFIRMATION", "Bank transfer sent, waiting for NIBSS confirmation"],
          [
            "PAYOUT_UNKNOWN",
            "Provider timeout, locked until reconciled. Never retried on another rail",
          ],
          ["COMPLETED", "Naira settled in the bank account"],
          [
            "FAILED_REFUNDED_ON_CHAIN",
            "Payout failed or reversed. Exact cNGN refunded to senderWallet",
          ],
          ["EXPIRED", "Not paid within 15 minutes"],
          ["SANDBOX_SIMULATED", "Simulated completion with sk_test_ keys"],
        ],
      ),
    ],
  },
  {
    slug: "cngn-utilities",
    group: "cNGN rails",
    title: "Utilities and crypto bills",
    custodyModel: "hybrid",
    custodyNote: "Supports Non-Custodial external wallets (Celo cNGN and multi-chain USDC/USDT intents) as well as Sivan embedded wallets.",
    summary:
      "Pay airtime, data, electricity, cable TV and betting with cNGN or USDC via settlement-first utility rails.",
    blocks: [
      p("Service types: airtime, data, electricity, cable, betting."),
      h2("catalogues", "Reference catalogues"),
      p("Reading catalogues needs no key."),
      table(
        ["Catalogue", "Endpoint"],
        [
          ["Data plans (MTN, Airtel, Glo)", "GET /api/utilities/data/plans"],
          [
            "Cable TV (dstv, gotv, startimes)",
            "GET /api/ngn/utility/cable-tv/plans?cableTvType=dstv",
          ],
          [
            "Crypto utility capabilities & catalogue",
            "GET /api/utilities/crypto/capabilities and GET /api/utilities/crypto/catalogue",
          ],
        ],
      ),
      p(
        "Pass a data plan's id, for example plan_1gb_mtn_6, as planCode. Live purchases use the retail price saved by Sivan.",
      ),
      p(
        "Electricity DisCo codes: ikeja, eko, abuja, ibadan, enugu, kano, port-harcourt, benin, jos, kaduna, yola. meterType is prepaid or postpaid.",
      ),
      h2("fees", "cNGN utility fee schedule"),
      p(
        "cNGN airtime uses tiered fees capped at 30 cNGN. Mobile data carries a 50 cNGN fee, and electricity, cable TV, and sports betting carry a flat 100 cNGN fee. The exact feeNgn, totalCngn, and expectedCngnRaw are returned on every intent before transfer.",
      ),
      table(
        ["Service", "Bill amount (NGN)", "Sivan fee (cNGN)", "Total charged"],
        [
          ["Airtime (Tier 1)", "₦100 to ₦999", "10 cNGN", "billAmountNgn + 10"],
          ["Airtime (Tier 2)", "₦1,000 to ₦4,999", "20 cNGN", "billAmountNgn + 20"],
          ["Airtime (Tier 3 / Cap)", "₦5,000+", "30 cNGN (max)", "billAmountNgn + 30"],
          ["Data bundles", "₦250+", "50 cNGN", "billAmountNgn + 50"],
          ["Electricity, Cable TV, Betting", "₦1,000+", "100 cNGN", "billAmountNgn + 100"],
        ],
      ),
      h2("create", "Create a utility intent"),
      http(`POST /api/v1/cngn/utility-intents
Authorization: Bearer sk_live_...`),
      json({
        serviceType: "airtime",
        amountNgn: 100,
        targetPayload: { phoneNumber: "08102524846", network: "mtn" },
      }),
      json({
        serviceType: "data",
        amountNgn: 483,
        targetPayload: { phoneNumber: "08102524846", network: "mtn", planCode: "plan_1gb_mtn_6" },
      }),
      json({
        serviceType: "electricity",
        amountNgn: 2000,
        targetPayload: { disco: "ikeja", meterNumber: "12345678901", meterType: "prepaid" },
      }),
      p("Response 200 OK."),
      json({
        status: "ok",
        intent: {
          id: "cu_intent_01",
          serviceType: "airtime",
          status: "AWAITING_CNGN",
          treasuryWallet: "0x46eFfe0409BFE99b0435e7bb7219DC6586612345",
          billAmountNgn: 100,
          feeNgn: 10,
          totalCngn: 110,
          expectedCngnRaw: "110000000",
        },
      }),
      h2("confirm", "Confirm and track"),
      list([
        "Send exactly expectedCngnRaw cNGN on Celo Mainnet to intent.treasuryWallet.",
        'Call POST /api/v1/cngn/utility-intents/{id}/confirm with { "celoTxHash": "0x..." }.',
        "Poll GET /api/v1/cngn/utility-intents/{id}. COMPLETED returns utilityReceiptRef, fulfilledProvider and electricityToken for electricity. FAILED_REFUNDED_ON_CHAIN returns refundTxHash.",
      ]),
      h2("crypto-bills", "Settlement-first crypto utilities"),
      p(
        "End users can pay Nigerian airtime, data bundles, electricity (prepaid and postpaid), cable TV (DStv, GOtv, Startimes, Showmax), and betting directly from USDC or USDT balances. Minimum bill amount is ₦1,000.00 with an admin-configured flat fee (currently ₦100.00) quoted before Withdrawal PIN authorization.",
      ),
      http(`GET /api/utilities/crypto/capabilities
Authorization: Bearer <USER_JWT>`),
      json({
        data: {
          enabled: true,
          mode: "settlement_first",
          refundPolicy: "FULL_SETTLED_NET_NGN",
          flatFeeNgn: 100,
          minBillNgn: 1000,
        },
      }),
      http(`GET /api/utilities/crypto/catalogue
Authorization: Bearer <USER_JWT>`),
      json({
        data: {
          products: [
            {
              id: "airtime_mtn",
              label: "MTN Airtime",
              utility: "airtime",
              recipientLabel: "Phone number",
            },
            {
              id: "data_mtn_1gb",
              label: "MTN 1GB Data",
              utility: "data",
              recipientLabel: "Phone number",
              priceNgn: 1000,
            },
          ],
          funding: [
            {
              asset: "USDC",
              network: "base",
              decimals: 6,
              availableUnits: "25000000",
              minimumSourceUnits: "700000",
            },
          ],
        },
      }),
      http(`POST /api/utilities/crypto/quotes
Authorization: Bearer <USER_JWT>
Idempotency-Key: 4f5e6d7c-1234-4abc-9def-0123456789ab
Content-Type: application/json`),
      json({
        utility: "airtime",
        productId: "airtime_mtn",
        recipient: "08102524846",
        asset: "USDC",
        network: "base",
        billNgn: 1000,
      }),
      json({
        data: {
          reference: "cu_ff2e98e9",
          status: "QUOTED",
          quoteDigest: "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2",
          utility: "airtime",
          productId: "airtime_mtn",
          recipient: "08102524846",
          asset: "USDC",
          network: "base",
          sourceUnits: "740700",
          decimals: 6,
          billKobo: "100000",
          serviceFeeKobo: "10000",
          totalNgnKobo: "110000",
          changePolicy: "CREDIT_NGN_REMAINDER",
        },
      }),
      http(`POST /api/utilities/crypto/orders/{id}/authorize
Authorization: Bearer <USER_JWT>
Content-Type: application/json`),
      json({
        quoteDigest: "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2",
        pin: "123456",
      }),
      p("Response 202 Accepted."),
      json({
        data: {
          reference: "cu_ff2e98e9",
          status: "AUTHORIZED",
          utility: "airtime",
          recipient: "08102524846",
        },
      }),
      http(`GET /api/utilities/crypto/orders/{id}
Authorization: Bearer <USER_JWT>`),
      json({
        data: {
          reference: "cu_ff2e98e9",
          status: "COMPLETED",
          utility: "airtime",
          recipient: "08102524846",
          billKobo: "100000",
          serviceFeeKobo: "10000",
        },
      }),
      h2("partner-crypto-utilities", "Partner USDC/USDT Crypto Utilities (X-Sivan-Api-Key)"),
      p(
        "Partners with cryptoUtilities enabled can quote and execute settlement-first USDC/USDT bill payments for customers linked via POST /api/v1/partner/customer-sessions. Customer PIN authorization is still required on order execution.",
      ),
      http(`GET /api/v1/partner/utilities/capabilities
X-Sivan-Api-Key: sk_live_...`),
      json({
        data: {
          enabled: true,
          mode: "settlement_first",
          refundPolicy: "FULL_SETTLED_NET_NGN",
          flatFeeNgn: 100,
          minBillNgn: 1000,
          assets: ["USDC", "USDT"],
          utilities: ["airtime", "data", "electricity", "cable", "betting"],
        },
      }),
      http(`GET /api/v1/partner/utilities/catalogue?customerId=usr_9921_alpha
X-Sivan-Api-Key: sk_live_...`),
      json({
        data: {
          products: [
            {
              id: "airtime:mtn",
              label: "MTN Airtime",
              utility: "airtime",
              recipientLabel: "MTN Phone Number",
            },
          ],
          funding: [
            {
              asset: "USDC",
              network: "base",
              decimals: 6,
              availableUnits: "25000000",
              minimumSourceUnits: "700000",
            },
          ],
        },
      }),
      http(`POST /api/v1/partner/utilities/quotes
X-Sivan-Api-Key: sk_live_...
Idempotency-Key: 4f5e6d7c-1234-4abc-9def-0123456789ab
Content-Type: application/json`),
      json({
        customerId: "usr_9921_alpha",
        utility: "airtime",
        productId: "airtime:mtn",
        recipient: "08102524846",
        asset: "USDC",
        network: "base",
        billNgn: 1000,
      }),
      json({
        data: {
          reference: "cu_partner_01",
          status: "QUOTED",
          quoteDigest: "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2",
          utility: "airtime",
          productId: "airtime:mtn",
          recipient: "08102524846",
          asset: "USDC",
          network: "base",
          sourceUnits: "740700",
          decimals: 6,
          billKobo: "100000",
          serviceFeeKobo: "10000",
          totalNgnKobo: "110000",
          changePolicy: "CREDIT_NGN_REMAINDER",
        },
      }),
      http(`POST /api/v1/partner/utilities/orders/{id}/authorize
X-Sivan-Api-Key: sk_live_...
Content-Type: application/json`),
      json({
        customerId: "usr_9921_alpha",
        quoteDigest: "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2",
        pin: "123456",
      }),
      p("Response 202 Accepted."),
      json({
        data: {
          reference: "cu_partner_01",
          status: "AUTHORIZED",
          utility: "airtime",
          recipient: "08102524846",
        },
      }),
      http(`GET /api/v1/partner/utilities/orders/{id}?customerId=usr_9921_alpha
X-Sivan-Api-Key: sk_live_...`),
      json({
        data: {
          reference: "cu_partner_01",
          status: "COMPLETED",
          utility: "airtime",
          recipient: "08102524846",
          billKobo: "100000",
          serviceFeeKobo: "10000",
        },
      }),
      h2("non-custodial-crypto-utilities", "Non-Custodial Partner USDC/USDT Utilities (External Wallets)"),
      p(
        "External wallets on Arc, Base, Celo, Arbitrum, Polygon, Solana and Stellar can pay Nigerian Airtime, Mobile Data, Electricity, Cable TV and Sports Betting bills without creating a Sivan user wallet or Withdrawal PIN. Sivan's mandatory platform fee (currently ₦100 flat, governed server-side from Admin Hub) is always included in totalNgn and expectedAmountRaw and cannot be waived or overridden by the client.",
      ),
      http(`POST /api/v1/partner/utilities/intents
X-Sivan-Api-Key: sk_test_...
Idempotency-Key: ncutil-arc-001
Content-Type: application/json`),
      json({
        utility: "airtime",
        productId: "airtime:mtn",
        recipient: "08102524846",
        billNgn: 1050,
        asset: "USDC",
        network: "arc",
        refundAddress: "0x2222222222222222222222222222222222222222",
      }),
      p("Response 201 Created."),
      json({
        data: {
          intentId: "ncutil_9a1b2c3d",
          status: "AWAITING_DEPOSIT",
          utility: "airtime",
          productId: "airtime:mtn",
          recipient: "08102524846",
          pricing: {
            billNgn: 1050,
            sivanFeeNgn: 100,
            totalNgn: 1150,
            exchangeRate: "1500.00",
          },
          fundingInstructions: {
            fundingMode: "external_wallet",
            asset: "USDC",
            network: "arc",
            tokenContract: "0x3600000000000000000000000000000000000000",
            tokenDecimals: 6,
            expectedAmountRaw: "766667",
            depositAddress: "0x51aa000000000000000000000000000000000a4c",
            expiresAt: "2026-12-22T05:30:00.000Z",
          },
        },
        idempotentReplay: false,
      }),
      http(`POST /api/v1/partner/utilities/intents/:id/confirm
X-Sivan-Api-Key: sk_test_...
Content-Type: application/json`),
      json({ txHash: "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" }),
      p("Response 200 OK."),
      json({
        data: {
          intentId: "ncutil_9a1b2c3d",
          status: "COMPLETED",
          receiptRef: "SBX-UTIL-NCUTIL_9A1B2C",
          pricing: { billNgn: 1050, sivanFeeNgn: 100, totalNgn: 1150 },
        },
      }),
      http(`GET /api/v1/partner/utilities/intents/:id
X-Sivan-Api-Key: sk_test_...`),
      json({
        data: {
          intentId: "ncutil_9a1b2c3d",
          status: "COMPLETED",
          receiptRef: "SBX-UTIL-NCUTIL_9A1B2C",
        },
      }),
      note(
        "Mandatory fee & refund safety: client-supplied fee overrides are rejected (400 CLIENT_FEE_OVERRIDE_FORBIDDEN), every (network, txHash, logIndex) is replay-locked, and authoritative fulfillment failures trigger an exact on-chain refund of receivedAmountRaw to refundAddress (or verified senderWallet). Live verified on Arc USDC -> MTN Airtime (Ref: cu_f87528e0, 0.7758 USDC -> ₦1,050 Airtime + ₦100 fee, delivered in ~1 minute).",
      ),
    ],
  },
  {
    slug: "embedded-wallets",
    group: "Embedded wallets",
    title: "Wallets and funding",
    custodyModel: "embedded-wallet",
    custodyNote: "Provisions Sivan multi-chain wallets and Nigerian virtual bank accounts for your users.",
    summary: "Give your users multi-chain wallets and a Nigerian bank account to fund them.",
    blocks: [
      h2("provision", "Provision a wallet"),
      p(
        "Idempotent. If the user already has a self-custodied embedded wallet (backed by Privy) on that chain, the existing address is returned. Chains: solana, stellar, celo, base, arbitrum, polygon, arc, ethereum, bsc, starknet.",
      ),
      http(`POST /api/users/:userId/wallets
Authorization: Bearer sk_live_...`),
      json({ chain: "solana" }),
      json({
        data: {
          userId: "usr_9921_alpha",
          chain: "solana",
          address: "4a1A9cf30A86b2b333D1a743181aAE71a50BAFBc",
          acceptedAssets: ["USDC", "USDT"],
        },
      }),
      http(`GET /api/users/:userId/wallets?balances=true
Authorization: Bearer sk_live_...`),
      json({
        data: [
          {
            chain: "base",
            address: "0x4a1A9cf30A86b2b333D1a743181aAE71a50BAFBc",
            balances: { usdc: "12.50" },
          },
          {
            chain: "solana",
            address: "4a1A9cf30A86b2b333D1a743181aAE71a50BAFBc",
            balances: { usdc: "25.00", usdt: "5.00" },
          },
        ],
      }),
      h2("nuban", "NUBAN virtual account"),
      p(
        "Each user gets a dedicated Nigerian account number backed by CBN-licensed settlement partners. Transfers into it credit their Sivan balance within 150ms of the verified deposit notice.",
      ),
      http(`POST /api/virtual-accounts/paystack/create
Authorization: Bearer <TOKEN>`),
      json({
        userId: "usr_9921_alpha",
        customerName: "Emeka Obi",
        customerEmail: "emeka@example.com",
        customerPhone: "2348012345678",
      }),
      json({
        success: true,
        accountNumber: "9926006631",
        bankName: "Wema Bank",
        accountName: "Sivan . Emeka Obi",
        currency: "NGN",
      }),
      h2("corridors", "Supported corridors"),
      table(
        ["Currency / Rail", "Status & Mechanism"],
        [
          ["NGN", "Live . NUBAN virtual accounts and bank payouts in under 1 to 2 minutes"],
          ["KES", "Supported . Safaricom M-Pesa"],
          ["GHS", "Supported . MTN MoMo, Vodafone Cash"],
          ["MoneyGram (Stellar)", "Sandbox testing (Coming soon) . Global cash-to-USDC corridor"],
        ],
      ),
    ],
  },
  {
    slug: "withdrawals",
    group: "Embedded wallets",
    title: "Withdrawals",
    custodyModel: "embedded-wallet",
    custodyNote: "Withdraws from a Sivan user wallet to Nigerian banks or Ghanaian mobile money.",
    summary: "Withdraw wallet balances to Nigerian banks or Ghanaian mobile money.",
    blocks: [
      h2("resolve", "1. List banks and resolve the account name"),
      http(`GET /api/ngn/banks?currency=ngn`),
      json({
        data: [
          { id: "058", name: "Guaranty Trust Bank", code: "058" },
          { id: "999992", name: "OPay", code: "999992" },
        ],
      }),
      http(`GET /api/ngn/bank-account/resolve?bankId=058&accountNumber=0123456789`),
      json({
        data: {
          accountName: "EMEKA OBI",
          accountNumber: "0123456789",
          bankId: "058",
        },
      }),
      h2("ngn", "2. Quote and withdraw Naira"),
      p(
        "Specify sourceAmount to spend an exact USDC/USDT amount, or pass targetDestinationAmount when the recipient must receive an exact Naira total (Sivan computes the exact crypto debit automatically).",
      ),
      http(`GET /api/ngn/quote?userId=usr_9921_alpha&direction=offramp&sourceCurrency=usdc&destinationCurrency=ngn&targetDestinationAmount=10000&network=base
Authorization: Bearer <TOKEN>`),
      json({
        data: {
          id: "ngnq_019283",
          direction: "offramp",
          sourceCurrency: "usdc",
          destinationCurrency: "ngn",
          sourceAmount: "6.85",
          destinationAmount: "10000.00",
          network: "base",
        },
      }),
      http(`POST /api/ngn/offramp/orders
Authorization: Bearer <TOKEN>`),
      json({
        userId: "usr_9921_alpha",
        quoteId: "ngnq_019283",
        pin: "123456",
      }),
      json({
        data: {
          id: "ngnt_9921_01",
          status: "bank_processing",
          destinationAmount: "10000.00",
          feeNgn: 50,
          settlementRail: "NIBSS_NIP",
        },
      }),
      h2("ngn-balance-transfer", "3. Send directly from Naira balance"),
      http(`POST /api/users/:userId/ngn/bank-transfer
Authorization: Bearer <TOKEN>
Content-Type: application/json`),
      json({
        accountNumber: "0123456789",
        bankCode: "058",
        bankName: "Guaranty Trust Bank",
        accountName: "EMEKA OBI",
        amount: 5000,
        pin: "123456",
        narration: "Sivan NGN payout",
      }),
      json({
        data: {
          transferId: "ngnt_bal_01",
          status: "completed",
          amountNgn: 5000,
          feeNgn: 25,
        },
      }),
      h2("ghs", "4. Withdraw Cedi to mobile money"),
      http(`POST /api/ghs/offramp/orders
Authorization: Bearer <TOKEN>`),
      json({
        userId: "usr_9921_alpha",
        amountGhs: 150,
        mobileMoneyNumber: "233241234567",
        provider: "MTN",
      }),
      json({
        data: {
          id: "ghst_9921_01",
          status: "PROCESSING",
          amountGhs: 150,
        },
      }),
    ],
  },
  {
    slug: "telegram-web",
    group: "Embedded wallets",
    title: "Telegram and web embed",
    custodyModel: "embedded-wallet",
    custodyNote: "Embeds the authenticated Sivan user wallet inside Telegram or your web app.",
    summary: "Open the Sivan wallet inside Telegram or your own site.",
    blocks: [
      h2("link", "Link a Telegram account"),
      http(`POST /api/identity/link-telegram/redeem
x-sivan-identity-link-secret: <PAYMENT_IDENTITY_LINK_SECRET>`),
      json({ telegramUserId: "123456789", phone: "2348012345678" }),
      json({
        success: true,
        userId: "usr_9921_alpha",
        phone: "2348012345678",
        telegramLinked: true,
      }),
      h2("miniapp", "Telegram Mini-App"),
      code("text", "https://t.me/SivanAi_bot?startapp=wallet"),
      p(
        "The link opens the full-screen wallet in Telegram and signs the user in. They can see balances, copy their NUBAN deposit account, check Service Agreements and withdraw.",
      ),
      h2("web", "Embed on the web"),
      code(
        "js",
        "const walletUrl = `https://app.sivantech.online/wallet?userId=${user.id}&token=${userToken}`;\nwindow.location.href = walletUrl;",
      ),
      code(
        "html",
        `<iframe
  src="https://app.sivantech.online/embed/wallet"
  width="100%"
  height="650px"
  frameborder="0"
  allow="clipboard-write"
></iframe>`,
      ),
    ],
  },
  {
    slug: "mcp",
    group: "AI agents",
    title: "MCP server",
    custodyModel: "embedded-wallet",
    custodyNote: "Executes authenticated Sivan account actions via Model Context Protocol.",
    summary: "Connect ChatGPT, Claude, Cursor and agent frameworks to Sivan tools.",
    blocks: [
      table(
        ["Setting", "Value"],
        [
          ["Endpoint", MCP_URL],
          ["Transport", "JSON-RPC 2.0 over HTTP (POST /mcp) and Server-Sent Events (GET /mcp)"],
          ["Protocol version", "2024-11-05"],
          ["Auth", "None for read, quote and prepare tools. Bearer sk_live_... for partner tools"],
        ],
      ),
      h2("chatgpt", "ChatGPT custom connector"),
      list([
        "Settings, Connectors, Advanced Settings, enable Developer Mode, Create Connector.",
        "Name: Sivan Payment Ai.",
        `MCP Server URL: ${MCP_URL}.`,
      ]),
      h2("claude", "Claude Desktop and Cursor"),
      code("json", JSON.stringify({ mcpServers: { sivan: { url: MCP_URL } } }, null, 2)),
      h2("tools", "Tools"),
      table(
        ["Tool", "What it does"],
        [
          ["sivan_resolve_bank_account", "Verifies a Nigerian NUBAN account name"],
          [
            "sivan_swap_to_cngn_quote",
            "Live Textile FX RFQ v2 quote for USDT or USDC to cNGN on Celo. takerAddress is optional for previews",
          ],
          ["sivan_swap_to_cngn_submit", "Finalizes a broadcast Celo swap hash with Textile RFQ"],
          ["sivan_cngn_payout_intent", "Creates or checks a cNGN to NGN bank payout"],
          [
            "sivan_cngn_utility_intent",
            "Creates or checks airtime, data, electricity, cable TV and betting intents",
          ],
          ["sivan_list_cngn_intents", "Lists recent payout and utility intents"],
          ["sivan_initiate_service_agreement", "Prepares a milestone Service Agreement"],
          ["sivan_verify_milestone_and_release", "Releases a verified milestone"],
          ["sivan_create_payment_link", "Generates a payment link"],
          ["sivan_get_balance", "Queries multi-chain balances"],
        ],
      ),
      note(
        "Sivan admins can turn individual tools on or off. Call tools/list to see what is live.",
      ),
    ],
  },
  {
    slug: "webmcp",
    group: "AI agents",
    title: "WebMCP in the browser",
    custodyModel: "embedded-wallet",
    custodyNote: "Runs browser-mediated Sivan tools with human confirmation on the user's account.",
    summary: "Browser AI agents call Sivan tools from the page, with a human confirmation step.",
    blocks: [
      p(
        "Sivan implements the W3C WebMCP draft. Agents in the browser find tools on document.modelContext or window.SIVAN_WEBMCP.",
      ),
      table(
        ["Tool", "Parameters", "What it does"],
        [
          [
            "create_service_agreement",
            "counterparty, amount, currency, milestones, deliverables",
            "Drafts an agreement for human approval",
          ],
          ["get_wallet_balances", "asset (usdc or usdt)", "Spendable balances across chains"],
          ["fund_service_agreement", "agreementId, network", "Locks USDC in the agreement vault"],
          [
            "release_agreement_milestone",
            "agreementId, milestoneIndex",
            "Pays a milestone to the seller",
          ],
        ],
      ),
      code(
        "js",
        `const tools = window.SIVAN_WEBMCP.listTools();

const result = await window.SIVAN_WEBMCP.callTool("create_service_agreement", {
  counterparty: "@soliame",
  amount: 20,
  currency: "USDC",
  milestones: 2,
  deliverables: "Mobile Application UI/UX Design",
});`,
      ),
      note(
        "Agents cannot move funds without the person approving the confirmation card. Sivan never asks for or stores private keys.",
      ),
    ],
  },
  {
    slug: "agent-protocols",
    group: "AI agents",
    title: "On-chain agent standards",
    custodyModel: "non-custodial",
    custodyNote: "External agent wallets sign directly on-chain with no Sivan wallet required.",
    summary: "Agent identity, attribution, micropayments and proof of human on Celo.",
    blocks: [
      table(
        ["Standard", "How Sivan uses it"],
        [
          [
            "ERC-8004",
            "Sivan Payment Ai is Agent #10089 on Celo Mainnet, wallet 0x46eFfe0409BFE99b0435e7bb7219DC6586612345",
          ],
          [
            "ERC-8021",
            "Outbound Celo agent transactions carry the attribution suffix celo_bdb587d550be",
          ],
          ["x402 / EIP-3009", "Micropayment challenge endpoint at /api/v1/agent/x402"],
          ["Self Agent ID", "Unverified bots capped at $50, verified human agents at $5,000"],
          ["Textile FX RFQ v2", "Converts Celo USDT and USDC to cNGN at market rate"],
        ],
      ),
      h2("tokens", "Celo token contracts"),
      table(
        ["Token", "Contract"],
        [
          ["cNGN", "0xF6829D7393dAe24509eb1E52eE8e572e2E271a4f"],
          ["USDT", "0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e"],
          ["USDC", "0xcebA9300f2b948710d2653dD7B07f33A8B32118C"],
          ["USDm (cUSDM)", "0x765DE816845861e75A25fCA122bb6898B8B1282a"],
        ],
      ),
      h2("frameworks", "Agent frameworks"),
      p("ElizaOS, LangChain, CrewAI, AutoGPT and Claude Desktop connect through the MCP server."),
    ],
  },
  {
    slug: "webhooks",
    group: "Reference",
    title: "Webhooks and error codes",
    summary: "Signed webhook events across Ramp, CCTP V2, cNGN and Checkout Flows, HMAC-SHA256 verification and standard error codes.",
    blocks: [
      p(
        "Each outbound webhook is signed with HMAC-SHA256 in the x-sivan-signature header and delivered via a durable outbox with exponential backoff. Always verify the signature against the raw request body before updating your database.",
      ),
      h2("events", "1. Webhook event catalog"),
      table(
        ["Event", "Rail", "When"],
        [
          ["ramp.deposit_confirmed", "Partner Ramp", "External wallet USDC/USDT deposit verified on-chain (BigInt minor units)"],
          ["ramp.payout_pending", "Partner Ramp", "NGN bank payout dispatched (order status is processing while in flight)"],
          ["ramp.completed", "Partner Ramp", "Naira settled in the destination bank account"],
          ["ramp.failed_refunded_on_chain", "Partner Ramp", "Authoritative payout failure; exact on-chain refund broadcast to refundAddress"],
          ["ramp.reversed_refunded_on_chain", "Partner Ramp", "Authoritative bank reversal; exact on-chain refund broadcast to refundAddress"],
          ["cctp.burn_verified", "Partner CCTP V2", "Source-chain USDC burn hash recorded and bound to the transfer"],
          ["cctp.attested", "Partner CCTP V2", "Circle Iris attestation verified with exact MessageSent destination binding"],
          ["cctp.minted", "Partner CCTP V2", "Native USDC minted on the destination chain"],
          ["cctp.failed", "Partner CCTP V2", "Transfer failed before source-chain burn (burned funds are never marked failed on transient outages)"],
          ["payout.completed", "cNGN Payouts", "Naira settled in the bank account"],
          ["payout.failed", "cNGN Payouts", "The bank rejected the payout"],
          ["payout.reversed", "cNGN Payouts", "The bank reversed a payout"],
          ["payment.successful", "WhatsApp Flows", "Customer completed payment on a dispatched checkout flow"],
          ["partner.approved", "Partner Portal", "Your partner account was approved for live production access"],
        ],
      ),
      h2("verify", "2. Verify webhook signatures"),
      p(
        "Use SivanClient.verifyWebhookSignature from @sivanai/sdk or verify the raw body directly with Node crypto:",
      ),
      code(
        "ts",
        `import { SivanClient } from "@sivanai/sdk";

const isValid = SivanClient.verifyWebhookSignature(
  rawBody,
  req.headers["x-sivan-signature"],
  process.env.SIVAN_WEBHOOK_SECRET!
);`,
      ),
      code(
        "ts",
        `import { createHmac, timingSafeEqual } from "node:crypto";

export function verify(body: string, signature: string, secret: string) {
  const expected = createHmac("sha256", secret).update(body).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}`,
      ),
      h2("errors", "3. Standard error codes"),
      table(
        ["Code", "HTTP", "Meaning & Action"],
        [
          ["TX_ALREADY_REDEEMED", "409", "This (network, txHash, logIndex) was already used to settle another order or intent. Do not retry with the same txHash."],
          ["IDEMPOTENCY_CONFLICT", "409", "The same Idempotency-Key was sent with a different request payload. Generate a new key for a new order."],
          ["PAYOUT_STATUS_UNKNOWN", "409", "Bank payout commit status is currently unknown. Hold safely and await webhook or reconciliation; never retry or refund blindly."],
          ["CLIENT_FEE_OVERRIDE_FORBIDDEN", "400", "Client-supplied fee or markup override fields are rejected. Fees are governed strictly server-side."],
          ["UNDERPAYMENT", "400", "On-chain received minor units are strictly less than expectedAmountRaw."],
          ["MESSAGE_BINDING_MISMATCH", "409", "Circle Iris MessageSent payload does not match the transfer quote (destination address, amount, or domain mismatch)."],
          ["QUOTE_EXPIRED", "410", "Quote TTL elapsed before order creation. Request a fresh quote."],
          ["PARTNER_RAMP_NOT_APPROVED", "403", "Partner key is not approved or ramp switch is OFF for this environment."],
        ],
      ),
    ],
  },
  {
    slug: "networks",
    group: "Reference",
    title: "Networks and explorers",
    summary: "Supported chains, assets and where to check each transaction.",
    blocks: [
      table(
        ["Network", "Assets", "Notes"],
        [
          ["Base", "USDC", "Circle CCTP V2 and gasless Paymaster v0.8 (EIP-7702)"],
          ["Arc", "USDC", "Native USDC mainnet settlement via Circle CCTP V2 Forwarding"],
          [
            "Arbitrum One",
            "USDC, USDT",
            "Gas sponsored through Privy, Circle CCTP V2 and Paymaster v0.8",
          ],
          ["Polygon", "USDC", "Circle CCTP V2 and gasless Paymaster v0.8"],
          [
            "Celo",
            "USDm (cUSDM), USDC, USDT, cNGN",
            "cNGN payouts, utilities, ERC-8004 #10089 and x402",
          ],
          ["Solana", "USDC, USDT", "Gas sponsored transfers and Circle CCTP V2"],
          [
            "Stellar",
            "USDC",
            "Zero gas through CAP-0015, CCTP V2; MoneyGram Sandbox testing (Coming soon)",
          ],
          ["Starknet", "USDC", "Circle CCTP V2 with AVNU paymaster"],
          ["Ethereum, BSC", "USDC, USDT", "Embedded wallet provisioning and deposits"],
        ],
      ),
      table(
        ["Network", "Explorer"],
        [
          ["Base", "https://basescan.org/tx/{TX_HASH}"],
          ["Arc", "https://arcscan.app/tx/{TX_HASH}"],
          ["Arbitrum One", "https://arbiscan.io/tx/{TX_HASH}"],
          ["Polygon", "https://polygonscan.com/tx/{TX_HASH}"],
          ["Celo", "https://celoscan.io/tx/{TX_HASH}"],
          ["Solana", "https://solscan.io/tx/{TX_HASH}"],
          ["Stellar", "https://stellar.expert/explorer/public/tx/{TX_HASH}"],
          ["Starknet", "https://starkscan.co/tx/{TX_HASH}"],
        ],
      ),
    ],
  },
  {
    slug: "security-compliance",
    group: "Reference",
    title: "Security and compliance",
    summary: "Licensed partners, pricing, KYB tiers and fraud checks.",
    blocks: [
      h2("partners", "Licensed settlement partners"),
      p(
        "Sivan does not hold customer Naira. Bank payouts, virtual accounts and utilities run through CBN-licensed partners and settle over NIBSS / NIP.",
      ),
      list([
        "Nomba, CBN-licensed Payment Service Provider and Mobile Money Operator.",
        "9PSB, CBN-licensed Payment Service Bank.",
      ]),
      h2("pricing", "Pricing"),
      table(
        ["Product", "Fee"],
        [
          [
            "cNGN to NGN bank payouts",
            "Flat Naira fee, quoted before you confirm. B2B tiers available",
          ],
          ["Service Agreements", "1.5% buyer service fee"],
          ["FX conversion", "Live Textile FX RFQ v2 rate, no Sivan FX spread"],
        ],
      ),
      h2("tiers", "Partner KYB tiers"),
      table(
        ["Tier", "Access"],
        [
          ["Tier 0", "Sandbox only, sk_test_ keys"],
          [
            "Tier 1",
            "Controlled pilot. ₦50,000 per payout, ₦100,000 daily per partner, ₦200,000 global daily",
          ],
          ["Tier 2", "Institutional. Higher limits with enhanced KYB and on-chain KYT"],
        ],
      ),
      h2("controls", "Risk controls"),
      list([
        "Every bank payout records the recipient's legal account name before cNGN is accepted.",
        "Every intent is screened against 125+ OFAC SDN addresses, GoPlus Celo risk checks, and structuring and mule fan-in patterns.",
        "Use approvedWallets to lock payouts to specific Celo wallets, or leave it [] for MiniPay, MetaMask and smart wallet users.",
      ]),
    ],
  },
  {
    slug: "refunds",
    group: "Reference",
    title: "Refunds",
    summary: "When cNGN comes back on-chain, and when it waits for reconciliation.",
    blocks: [
      table(
        ["Case", "What happens"],
        [
          [
            "Bank payout failed or reversed",
            "Exact cNGN refunded on-chain to the verified senderWallet",
          ],
          [
            "Provider timeout (PAYOUT_UNKNOWN)",
            "No instant refund and no retry on another rail. Locked until reconciled with the original provider",
          ],
          [
            "Sender wallet not allowlisted (403 SENDER_WALLET_NOT_ALLOWLISTED)",
            "Rejected before payout. cNGN stays in the Sivan treasury for manual review and return",
          ],
          ["Utility provider rejected", "Exact cNGN refunded on-chain (FAILED_REFUNDED_ON_CHAIN)"],
        ],
      ),
      note("One Celo transfer can only be redeemed once across both payout and utility intents."),
      p("Questions about a refund: support@sivantech.online."),
    ],
  },
];

export const docGroups = [...new Set(docPages.map((p) => p.group))];
export const findDoc = (slug: string) => docPages.find((p) => p.slug === slug);
