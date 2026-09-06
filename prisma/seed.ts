import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// ==================== FAQ Knowledge Base ====================
// Banking FAQs across all categories from the thesis scope
// Categories: Accounts, Cards, Loans, Digital Banking, Transfers,
// ATM & POS, Payments & Bills, Fraud & Security, BVN & KYC,
// Savings & Deposits, International Banking, Customer Service, General Banking
const faqs: { question: string; answer: string; category: string }[] = [
  // ============================================================
  // ACCOUNTS
  // ============================================================
  {
    question: "How do I open a bank account?",
    answer:
      "To open an account, visit a branch with a valid identification document and other required KYC information. You may also begin the process through our mobile app or website. After verification, your account will be activated.",
    category: "Accounts",
  },
  {
    question: "What documents do I need to open an account?",
    answer:
      "You may need a valid government-issued identification document, proof of address, passport photograph, phone number, and other KYC information depending on the account type.",
    category: "Accounts",
  },
  {
    question: "Can I open a bank account online?",
    answer:
      "Yes. Eligible customers can start the account-opening process through our website or mobile banking application. You will need to provide the required personal and identification information for verification.",
    category: "Accounts",
  },
  {
    question: "What types of bank accounts are available?",
    answer:
      "Common account types include savings accounts, current accounts, fixed deposit accounts, and domiciliary accounts. Each account type has different features and requirements.",
    category: "Accounts",
  },
  {
    question: "What is a savings account?",
    answer:
      "A savings account is designed for customers who want to save money while having access to everyday banking services. Depending on the account type, interest may be paid on eligible balances.",
    category: "Accounts",
  },
  {
    question: "What is a current account?",
    answer:
      "A current account is designed for frequent transactions and may be suitable for individuals and businesses that make regular payments, transfers, and withdrawals.",
    category: "Accounts",
  },
  {
    question: "What is a domiciliary account?",
    answer:
      "A domiciliary account allows eligible customers to hold and transact in foreign currencies. Requirements and supported currencies depend on the bank's policies.",
    category: "Accounts",
  },
  {
    question: "What is a fixed deposit account?",
    answer:
      "A fixed deposit account allows you to place money with the bank for an agreed period at an agreed interest rate. Early withdrawal may be subject to applicable terms.",
    category: "Accounts",
  },
  {
    question: "What is the minimum balance for an account?",
    answer:
      "Minimum balances depend on the account type. Please check the applicable account terms or contact customer service for the current requirement.",
    category: "Accounts",
  },
  {
    question: "Can I have more than one account?",
    answer:
      "Yes. Customers may have multiple accounts depending on the products they qualify for and the bank's account-opening policies.",
    category: "Accounts",
  },
  {
    question: "How do I check my account balance?",
    answer:
      "You can check your balance through mobile banking, internet banking, USSD, an ATM, or by visiting a branch.",
    category: "Accounts",
  },
  {
    question: "How do I view my transaction history?",
    answer:
      "You can view recent transactions through mobile banking, internet banking, an ATM mini statement, or by requesting a statement from a branch.",
    category: "Accounts",
  },
  {
    question: "How do I change my personal information?",
    answer:
      "You can update eligible information through supported digital channels or visit a branch with the required identification and supporting documents.",
    category: "Accounts",
  },
  {
    question: "How do I change my phone number?",
    answer:
      "For security reasons, changing your registered phone number may require identity verification. Contact customer support or visit a branch with valid identification.",
    category: "Accounts",
  },
  {
    question: "How do I change my email address?",
    answer:
      "You may be able to update your email address through internet or mobile banking. If the option is unavailable, contact customer support or visit a branch.",
    category: "Accounts",
  },
  {
    question: "How do I close my bank account?",
    answer:
      "To close an account, contact the bank or visit a branch with valid identification. Any outstanding obligations and pending transactions may need to be resolved before closure.",
    category: "Accounts",
  },
  {
    question: "What is a dormant account?",
    answer:
      "A dormant account is an account that has had no qualifying customer activity for a period defined by the bank's policies and applicable regulations.",
    category: "Accounts",
  },
  {
    question: "How do I reactivate a dormant account?",
    answer:
      "You may need to visit a branch with valid identification and complete an account reactivation or KYC update process.",
    category: "Accounts",
  },
  {
    question: "Can I open a joint account?",
    answer:
      "Joint accounts may be available to eligible customers. All required account holders will normally need to provide identification and complete the required documentation.",
    category: "Accounts",
  },
  {
    question: "Can I open an account for my business?",
    answer:
      "Yes. Business and corporate account products may be available. Requirements depend on the business structure and applicable KYC documentation.",
    category: "Accounts",
  },

  // ============================================================
  // CARDS
  // ============================================================
  {
    question: "How do I apply for a debit card?",
    answer:
      "You can request a debit card through supported mobile banking services or by visiting a branch. The card will be linked to your eligible account.",
    category: "Cards",
  },
  {
    question: "How do I get a replacement card?",
    answer:
      "Request a replacement through customer service, mobile banking where supported, or a branch. Additional charges may apply depending on the reason for replacement.",
    category: "Cards",
  },
  {
    question: "What should I do if my card is lost?",
    answer:
      "Immediately block or freeze the card through the mobile app, customer service, or another supported channel. Then request a replacement card.",
    category: "Cards",
  },
  {
    question: "What should I do if my card is stolen?",
    answer:
      "Immediately report the stolen card and request that it be blocked to prevent unauthorized transactions. Contact customer service as soon as possible.",
    category: "Cards",
  },
  {
    question: "How do I activate my debit card?",
    answer:
      "Card activation can usually be completed through a supported ATM, mobile banking application, or another channel provided by the bank.",
    category: "Cards",
  },
  {
    question: "How do I change my card PIN?",
    answer:
      "You can change your PIN through a supported ATM or mobile banking service where available. Never share your PIN with anyone.",
    category: "Cards",
  },
  {
    question: "What happens if I enter the wrong PIN?",
    answer:
      "Multiple incorrect PIN attempts may temporarily block your card for security reasons. Contact customer support if your card becomes blocked.",
    category: "Cards",
  },
  {
    question: "Why was my card declined?",
    answer:
      "A card may be declined because of insufficient funds, an incorrect PIN, an expired card, security restrictions, transaction limits, or network problems.",
    category: "Cards",
  },
  {
    question: "How do I check if my card is active?",
    answer:
      "You can check your card status through mobile banking if supported or contact customer service for assistance.",
    category: "Cards",
  },
  {
    question: "How do I report an unauthorized card transaction?",
    answer:
      "Report the transaction immediately through customer support or a branch. Provide the transaction date, amount, merchant information, and reference where available.",
    category: "Cards",
  },
  {
    question: "Can I use my card online?",
    answer:
      "Eligible debit cards can be used for online transactions where online payments are supported. Additional verification may be required for some transactions.",
    category: "Cards",
  },
  {
    question: "Can I use my card internationally?",
    answer:
      "Eligible cards may be used internationally. Availability, foreign exchange rates, and applicable fees depend on the card and transaction type.",
    category: "Cards",
  },
  {
    question: "What is a debit card?",
    answer:
      "A debit card allows you to make payments or withdraw money using funds available in your linked bank account.",
    category: "Cards",
  },
  {
    question: "What is a credit card?",
    answer:
      "A credit card allows an eligible customer to make purchases using an approved credit limit, subject to repayment terms and applicable charges.",
    category: "Cards",
  },
  {
    question: "How do I apply for a credit card?",
    answer:
      "Credit card applications can be made through supported channels. Eligibility may depend on income, account history, credit assessment, and other requirements.",
    category: "Cards",
  },
  {
    question: "What is my card withdrawal limit?",
    answer:
      "Withdrawal limits depend on the card type and account. Check your mobile banking application or contact customer support for your applicable limit.",
    category: "Cards",
  },
  {
    question: "What is my card transaction limit?",
    answer:
      "Transaction limits depend on your card type and channel. Your current limits can be confirmed through the bank's supported channels.",
    category: "Cards",
  },
  {
    question: "What should I do if my card expires?",
    answer:
      "Contact the bank if your card is approaching its expiry date. Replacement procedures depend on the bank's card renewal policy.",
    category: "Cards",
  },
  {
    question: "Can I use my card at an ATM?",
    answer:
      "Yes. Eligible debit cards can be used at supported ATMs for withdrawals, balance enquiries, and other available services.",
    category: "Cards",
  },
  {
    question: "Can I use my card at a POS terminal?",
    answer:
      "Yes. Eligible cards can be used at supported POS terminals for purchases. You may need to enter your PIN or complete another verification step.",
    category: "Cards",
  },

  // ============================================================
  // LOANS
  // ============================================================
  {
    question: "What types of loans are available?",
    answer:
      "Loan products may include personal loans, business loans, auto loans, mortgage loans, and education-related loans. Availability depends on the bank's current products.",
    category: "Loans",
  },
  {
    question: "How do I apply for a loan?",
    answer:
      "You can apply through a branch or supported digital channels. You will normally need to provide identification, income information, and other required documents.",
    category: "Loans",
  },
  {
    question: "What are the requirements for a loan?",
    answer:
      "Requirements vary by loan type but may include a valid identification document, active bank account, verifiable income, credit assessment, and supporting documentation.",
    category: "Loans",
  },
  {
    question: "Who is eligible for a loan?",
    answer:
      "Eligibility depends on the loan product and may consider age, income, employment or business status, credit history, and other requirements.",
    category: "Loans",
  },
  {
    question: "How long does loan approval take?",
    answer:
      "Processing times vary by loan type and application complexity. Customers are normally notified when a decision is available.",
    category: "Loans",
  },
  {
    question: "What is the interest rate on a loan?",
    answer:
      "Loan interest rates vary according to the product, amount, repayment period, and customer assessment. Contact the bank for current rates.",
    category: "Loans",
  },
  {
    question: "How do I repay my loan?",
    answer:
      "Loan repayments may be made through automatic deductions, transfers, mobile banking, internet banking, or branch payments depending on the loan agreement.",
    category: "Loans",
  },
  {
    question: "Can I repay my loan early?",
    answer:
      "Early repayment may be allowed. Check your loan agreement or contact the loan department to understand any applicable charges or conditions.",
    category: "Loans",
  },
  {
    question: "What happens if I miss a loan payment?",
    answer:
      "A missed payment may result in applicable charges and could affect your credit history. Contact the bank promptly if you are having difficulty making a repayment.",
    category: "Loans",
  },
  {
    question: "Can I increase my existing loan?",
    answer:
      "A loan increase may be possible depending on your repayment history, income, outstanding balance, and eligibility for additional credit.",
    category: "Loans",
  },
  {
    question: "Can I apply for another loan?",
    answer:
      "You may be eligible for another loan depending on your existing obligations, repayment history, income, and the requirements of the new loan product.",
    category: "Loans",
  },
  {
    question: "What is a personal loan?",
    answer:
      "A personal loan provides eligible customers with funds for approved personal purposes and is normally repaid over an agreed period.",
    category: "Loans",
  },
  {
    question: "What is a business loan?",
    answer:
      "A business loan provides financing for eligible business activities such as working capital, expansion, equipment, or other approved purposes.",
    category: "Loans",
  },
  {
    question: "What is a mortgage loan?",
    answer:
      "A mortgage loan is financing used to purchase, construct, or improve property, subject to the bank's eligibility and property requirements.",
    category: "Loans",
  },
  {
    question: "How can I check my loan balance?",
    answer:
      "You may check your outstanding loan balance through mobile banking, internet banking, customer service, or by requesting information from the loan department.",
    category: "Loans",
  },

  // ============================================================
  // DIGITAL BANKING
  // ============================================================
  {
    question: "How do I register for mobile banking?",
    answer:
      "Download the official mobile banking application, select the registration option, and follow the verification steps using your registered account information.",
    category: "Digital Banking",
  },
  {
    question: "How do I register for internet banking?",
    answer:
      "Visit the official internet banking portal and select the registration option. Follow the instructions to verify your account and create your login credentials.",
    category: "Digital Banking",
  },
  {
    question: "How do I log into mobile banking?",
    answer:
      "Open the official mobile banking application and enter your registered login credentials. If biometric login is enabled, you may use the supported biometric method.",
    category: "Digital Banking",
  },
  {
    question: "How do I reset my mobile banking password?",
    answer:
      "Select 'Forgot Password' on the login screen and follow the identity verification instructions. You may receive an OTP before creating a new password.",
    category: "Digital Banking",
  },
  {
    question: "How do I reset my internet banking password?",
    answer:
      "Select 'Forgot Password' on the internet banking login page and complete the required verification process.",
    category: "Digital Banking",
  },
  {
    question: "What should I do if I forget my username?",
    answer:
      "Use the username recovery option on the banking platform or contact customer support for assistance with recovering your username.",
    category: "Digital Banking",
  },
  {
    question: "What is USSD banking?",
    answer:
      "USSD banking allows customers to perform supported banking transactions using a short code on a mobile phone without requiring mobile internet.",
    category: "Digital Banking",
  },
  {
    question: "Can I use USSD without internet?",
    answer:
      "Yes. USSD services generally work without mobile internet, provided the registered phone number and network service are available.",
    category: "Digital Banking",
  },
  {
    question: "How do I check my balance using USSD?",
    answer:
      "Dial the bank's official USSD code from your registered phone number and select the balance enquiry option.",
    category: "Digital Banking",
  },
  {
    question: "Can I transfer money using mobile banking?",
    answer:
      "Yes. Mobile banking normally supports transfers to eligible accounts. Select Transfers and follow the prompts to enter the recipient and amount.",
    category: "Digital Banking",
  },
  {
    question: "Can I pay bills using mobile banking?",
    answer:
      "Yes. Supported mobile banking applications may allow customers to pay electricity, television, airtime, data, and other available bills.",
    category: "Digital Banking",
  },
  {
    question: "Is mobile banking secure?",
    answer:
      "Mobile banking uses security measures such as authentication, encryption, transaction monitoring, and OTP or biometric verification where supported.",
    category: "Digital Banking",
  },
  {
    question: "How do I enable biometric login?",
    answer:
      "Open the banking application's security settings and enable biometric authentication if your device and account support the feature.",
    category: "Digital Banking",
  },
  {
    question: "Can I use mobile banking abroad?",
    answer:
      "You may use mobile banking abroad where internet access and the required authentication services are available. Some transactions may have additional security checks.",
    category: "Digital Banking",
  },
  {
    question: "What should I do if the banking app is not working?",
    answer:
      "Check your internet connection, update the application, restart your device, and try again. If the problem continues, contact customer support.",
    category: "Digital Banking",
  },
  {
    question: "What should I do if I cannot log into internet banking?",
    answer:
      "Verify your username and password, check your internet connection, and use the password recovery option if necessary. Contact customer support if the problem persists.",
    category: "Digital Banking",
  },

  // ============================================================
  // TRANSFERS
  // ============================================================
  {
    question: "How do I transfer money to another bank?",
    answer:
      "Open mobile or internet banking, select Transfers, enter the destination bank and account number, verify the recipient information, enter the amount, and authorize the transaction.",
    category: "Transfers",
  },
  {
    question: "How do I transfer money within the same bank?",
    answer:
      "Use mobile banking, internet banking, USSD, or another supported channel. Select the recipient account, enter the amount, and authorize the transfer.",
    category: "Transfers",
  },
  {
    question: "How long does a transfer take?",
    answer:
      "Transfers within the same bank are generally processed quickly. Transfers to other banks may take longer depending on the payment network, bank, and transaction status.",
    category: "Transfers",
  },
  {
    question: "What is the daily transfer limit?",
    answer:
      "Transfer limits depend on the account and channel being used. Check your banking application or contact customer service for your current limit.",
    category: "Transfers",
  },
  {
    question: "How much does a transfer cost?",
    answer:
      "Transfer charges depend on the transaction type, amount, channel, and applicable banking fees. Check the current fee schedule before making a transfer.",
    category: "Transfers",
  },
  {
    question: "What should I do if a transfer fails?",
    answer:
      "Check the transaction status and your account balance. If the transaction failed but funds were deducted, contact customer support with the transaction reference.",
    category: "Transfers",
  },
  {
    question: "What should I do if money was deducted but the transfer failed?",
    answer:
      "Keep the transaction reference and contact customer support. The bank will investigate the transaction and process any applicable reversal according to its procedures.",
    category: "Transfers",
  },
  {
    question: "What happens if I transfer money to the wrong account?",
    answer:
      "Contact the bank immediately and provide the transaction details. The bank may initiate a recovery or reversal request, but recovery is not always guaranteed.",
    category: "Transfers",
  },
  {
    question: "Can I cancel a bank transfer?",
    answer:
      "A transfer may only be cancellable before it is fully processed. Contact customer support immediately if you need to stop a transaction.",
    category: "Transfers",
  },
  {
    question: "Can I transfer money internationally?",
    answer:
      "Eligible customers can make international transfers through supported channels. Recipient banking information and applicable documentation may be required.",
    category: "Transfers",
  },
  {
    question: "What information is needed for an international transfer?",
    answer:
      "International transfers may require the recipient's full name, account number or IBAN where applicable, bank name, address, and SWIFT/BIC code.",
    category: "Transfers",
  },
  {
    question: "What is a SWIFT code?",
    answer:
      "A SWIFT or BIC code identifies a bank when processing international payments.",
    category: "Transfers",
  },
  {
    question: "How do I find my transaction reference?",
    answer:
      "The transaction reference is normally displayed on your transaction receipt, mobile banking history, internet banking history, or notification.",
    category: "Transfers",
  },
  {
    question: "Can I schedule a transfer?",
    answer:
      "Scheduled transfers may be available through supported banking channels. Check the transfer options in your mobile or internet banking application.",
    category: "Transfers",
  },
  {
    question: "Can I transfer money on weekends?",
    answer:
      "Some electronic transfer services operate throughout the week. Processing times may vary depending on the payment network and transaction type.",
    category: "Transfers",
  },

  // ============================================================
  // ATM & POS
  // ============================================================
  {
    question: "How do I withdraw money from an ATM?",
    answer:
      "Insert or tap your eligible card at the ATM, enter your PIN, select withdrawal, choose or enter the amount, and follow the instructions.",
    category: "ATM & POS",
  },
  {
    question: "What should I do if an ATM keeps my card?",
    answer:
      "Do not attempt to force the card out. Record the ATM location and contact the bank immediately to report the retained card.",
    category: "ATM & POS",
  },
  {
    question: "What should I do if an ATM dispenses the wrong amount?",
    answer:
      "Keep the transaction receipt if available and contact customer support immediately with the ATM location, amount, date, and transaction reference.",
    category: "ATM & POS",
  },
  {
    question: "What should I do if an ATM debits me but does not give cash?",
    answer:
      "Report the failed cash withdrawal immediately with the transaction details. The bank will investigate the ATM transaction and process any applicable reversal.",
    category: "ATM & POS",
  },
  {
    question: "Can I withdraw money without my card?",
    answer:
      "Cardless withdrawal may be available through supported mobile or USSD services. Check your bank's available ATM services.",
    category: "ATM & POS",
  },
  {
    question: "What is a POS terminal?",
    answer:
      "A POS terminal is an electronic payment device used by merchants to accept card or supported electronic payments.",
    category: "ATM & POS",
  },
  {
    question: "Why did my POS transaction fail?",
    answer:
      "A POS transaction may fail because of insufficient funds, network problems, incorrect PIN, card restrictions, or a problem with the terminal.",
    category: "ATM & POS",
  },
  {
    question: "What should I do if I was charged twice at a POS?",
    answer:
      "Check your transaction history and report the duplicate transaction to customer support with the merchant information and transaction references.",
    category: "ATM & POS",
  },
  {
    question: "Can I check my balance at an ATM?",
    answer:
      "Yes. Most supported ATMs provide a balance enquiry option after you authenticate with your card and PIN.",
    category: "ATM & POS",
  },
  {
    question: "Can I print a mini statement at an ATM?",
    answer:
      "Some ATMs provide a mini statement option. Availability depends on the ATM and services provided.",
    category: "ATM & POS",
  },

  // ============================================================
  // PAYMENTS & BILLS
  // ============================================================
  {
    question: "Can I buy airtime through my bank account?",
    answer:
      "Yes. Airtime purchase may be available through mobile banking, internet banking, USSD, and other supported channels.",
    category: "Payments & Bills",
  },
  {
    question: "Can I buy mobile data through the bank?",
    answer:
      "Yes. Supported banking channels may allow you to purchase data bundles from participating network providers.",
    category: "Payments & Bills",
  },
  {
    question: "Can I pay my electricity bill through the bank?",
    answer:
      "Yes. Electricity bill payments may be available through mobile banking, internet banking, USSD, and other supported payment channels.",
    category: "Payments & Bills",
  },
  {
    question: "Can I pay for television subscriptions?",
    answer:
      "Supported television subscription providers may be available under the bill payment section of mobile banking, internet banking, or USSD.",
    category: "Payments & Bills",
  },
  {
    question: "What should I do if my bill payment fails?",
    answer:
      "Check the transaction status and retain the transaction reference. Contact customer support if your account was debited but the bill was not paid.",
    category: "Payments & Bills",
  },
  {
    question: "What happens if I pay a bill twice?",
    answer:
      "Contact customer support or the relevant bill provider with both transaction references. The appropriate provider will investigate the duplicate payment.",
    category: "Payments & Bills",
  },
  {
    question: "How do I check my bill payment history?",
    answer:
      "You can review bill payment transactions through mobile banking, internet banking, or your account statement.",
    category: "Payments & Bills",
  },
  {
    question: "Can I make merchant payments using my bank account?",
    answer:
      "Yes. Merchant payments may be supported through cards, transfers, QR payments, POS terminals, or other available payment channels.",
    category: "Payments & Bills",
  },
  {
    question: "What is a QR payment?",
    answer:
      "A QR payment allows customers to make an electronic payment by scanning a compatible QR code using a supported banking or payment application.",
    category: "Payments & Bills",
  },
  {
    question: "Can I make recurring payments?",
    answer:
      "Recurring payment functionality may be available for selected services. Check your banking application for supported recurring payment options.",
    category: "Payments & Bills",
  },

  // ============================================================
  // FRAUD & SECURITY
  // ============================================================
  {
    question: "How do I protect my bank account from fraud?",
    answer:
      "Use strong passwords, protect your PIN and OTP, enable available security features, avoid suspicious links, and report unusual transactions immediately.",
    category: "Fraud & Security",
  },
  {
    question: "What should I do if I suspect fraud?",
    answer:
      "Contact the bank immediately through an official customer service channel and report the suspicious activity. Do not share additional security information with anyone.",
    category: "Fraud & Security",
  },
  {
    question: "Should I share my OTP with anyone?",
    answer:
      "No. Never share your OTP with another person, including someone claiming to be a bank employee.",
    category: "Fraud & Security",
  },
  {
    question: "Should I share my banking PIN?",
    answer:
      "No. Your PIN is confidential and should never be shared with anyone.",
    category: "Fraud & Security",
  },
  {
    question: "What should I do if someone asks for my banking password?",
    answer:
      "Do not provide it. Contact the bank through an official channel if you believe your account may be at risk.",
    category: "Fraud & Security",
  },
  {
    question: "What should I do if I receive a suspicious banking message?",
    answer:
      "Do not click suspicious links or provide personal information. Contact the bank through an official channel to verify the message.",
    category: "Fraud & Security",
  },
  {
    question: "How do I block my card?",
    answer:
      "You can block or freeze your card through supported mobile banking features or by contacting customer support.",
    category: "Fraud & Security",
  },
  {
    question: "How do I block my account?",
    answer:
      "If you believe your account is compromised, contact customer support immediately and request the appropriate security restriction.",
    category: "Fraud & Security",
  },
  {
    question: "How do I report an unauthorized transaction?",
    answer:
      "Contact customer support immediately and provide the transaction date, amount, reference, and any other relevant information.",
    category: "Fraud & Security",
  },
  {
    question: "What is two-factor authentication?",
    answer:
      "Two-factor authentication adds an additional verification step to your login or transaction, such as an OTP or biometric verification.",
    category: "Fraud & Security",
  },

  // ============================================================
  // BVN & KYC
  // ============================================================
  {
    question: "What is BVN?",
    answer:
      "BVN stands for Bank Verification Number. It is a unique banking identification number used in Nigeria to help verify customers across banking institutions.",
    category: "BVN & KYC",
  },
  {
    question: "Why do I need a BVN?",
    answer:
      "BVN helps banks verify customer identity and supports secure banking and KYC processes.",
    category: "BVN & KYC",
  },
  {
    question: "How do I register for BVN?",
    answer:
      "BVN enrollment is completed through an approved banking enrollment process. Visit a participating bank branch with the required identification information.",
    category: "BVN & KYC",
  },
  {
    question: "How do I link my BVN to my account?",
    answer:
      "You can link your BVN through supported digital channels or by visiting a branch. You may need to provide your BVN and valid identification.",
    category: "BVN & KYC",
  },
  {
    question: "What is KYC?",
    answer:
      "KYC means Know Your Customer. It is the process banks use to verify customer identity and collect required information.",
    category: "BVN & KYC",
  },
  {
    question: "Why does the bank need my identification?",
    answer:
      "Identification documents help the bank verify your identity, comply with regulatory requirements, and protect your account from unauthorized activity.",
    category: "BVN & KYC",
  },
  {
    question: "How do I update my KYC information?",
    answer:
      "Contact the bank or visit a branch with the required identification and supporting documents to update your KYC information.",
    category: "BVN & KYC",
  },
  {
    question: "What happens if my KYC information is incomplete?",
    answer:
      "The bank may request additional information or documentation. Certain account services may be restricted until required information is provided.",
    category: "BVN & KYC",
  },
  {
    question: "Can I change my name on my bank account?",
    answer:
      "Yes, subject to verification and the required supporting documentation. Contact the bank or visit a branch for the name-change process.",
    category: "BVN & KYC",
  },
  {
    question: "Why is identity verification important?",
    answer:
      "Identity verification helps protect customers, reduce fraud, and ensure compliance with banking and financial regulations.",
    category: "BVN & KYC",
  },

  // ============================================================
  // SAVINGS & DEPOSITS
  // ============================================================
  {
    question: "How can I start saving money?",
    answer:
      "You can start by opening an eligible savings account and regularly depositing money. Some banking products may also provide automated or scheduled savings features.",
    category: "Savings & Deposits",
  },
  {
    question: "Do savings accounts earn interest?",
    answer:
      "Eligible savings accounts may earn interest according to the account's terms and applicable rates.",
    category: "Savings & Deposits",
  },
  {
    question: "How is savings interest calculated?",
    answer:
      "Interest calculation depends on the account type, balance, applicable rate, and the bank's interest calculation method.",
    category: "Savings & Deposits",
  },
  {
    question: "What is a fixed deposit?",
    answer:
      "A fixed deposit allows you to place money with the bank for a specified period at an agreed interest rate.",
    category: "Savings & Deposits",
  },
  {
    question: "Can I withdraw from a fixed deposit early?",
    answer:
      "Early withdrawal may be possible depending on the deposit terms, but interest adjustments or charges may apply.",
    category: "Savings & Deposits",
  },
  {
    question: "What happens when my fixed deposit matures?",
    answer:
      "At maturity, the deposit may be paid into your designated account or renewed according to your instructions and the product terms.",
    category: "Savings & Deposits",
  },
  {
    question: "Can I add money to a fixed deposit?",
    answer:
      "Additional deposits may require opening a new fixed deposit or using another eligible savings product. Contact the bank for available options.",
    category: "Savings & Deposits",
  },
  {
    question: "What is a savings goal?",
    answer:
      "A savings goal is a target amount you set aside for a specific purpose. Some digital banking products may provide tools to help you track savings goals.",
    category: "Savings & Deposits",
  },
  {
    question: "Can I automate my savings?",
    answer:
      "Automated savings may be available through scheduled transfers or dedicated savings products, depending on the bank's services.",
    category: "Savings & Deposits",
  },
  {
    question: "Can I withdraw from my savings account anytime?",
    answer:
      "Withdrawals are generally allowed subject to the account's terms, available balance, transaction limits, and applicable restrictions.",
    category: "Savings & Deposits",
  },

  // ============================================================
  // INTERNATIONAL BANKING
  // ============================================================
  {
    question: "What is international banking?",
    answer:
      "International banking refers to banking services involving foreign currencies, international transfers, overseas payments, and other cross-border transactions.",
    category: "International Banking",
  },
  {
    question: "What is a domiciliary account used for?",
    answer:
      "A domiciliary account is used to hold and make eligible transactions in foreign currencies.",
    category: "International Banking",
  },
  {
    question: "Which currencies can I hold?",
    answer:
      "Supported foreign currencies depend on the bank's available domiciliary products and current policies.",
    category: "International Banking",
  },
  {
    question: "How do I receive money from abroad?",
    answer:
      "You can receive eligible international transfers by providing the sender with your account details and the bank's required international banking information, such as a SWIFT/BIC code.",
    category: "International Banking",
  },
  {
    question: "How long does an international transfer take?",
    answer:
      "International transfers may take several business days depending on the destination, correspondent banks, currency, payment network, and compliance checks.",
    category: "International Banking",
  },
  {
    question: "Are there fees for international transfers?",
    answer:
      "International transfers may attract transfer, correspondent, processing, or foreign exchange charges depending on the transaction.",
    category: "International Banking",
  },
  {
    question: "What is a foreign exchange rate?",
    answer:
      "A foreign exchange rate is the rate used to convert one currency into another. The applicable rate may vary depending on the transaction and time.",
    category: "International Banking",
  },
  {
    question: "Can I use my debit card abroad?",
    answer:
      "Eligible cards may be used abroad at supported merchants and ATMs. Foreign exchange conversion and applicable fees may apply.",
    category: "International Banking",
  },
  {
    question: "Can I receive foreign currency into my account?",
    answer:
      "Eligible domiciliary accounts may receive supported foreign currencies through approved international payment channels.",
    category: "International Banking",
  },
  {
    question: "What is IBAN?",
    answer:
      "IBAN stands for International Bank Account Number. It is used by participating countries to identify bank accounts for international payments.",
    category: "International Banking",
  },

  // ============================================================
  // CUSTOMER SERVICE & COMPLAINTS
  // ============================================================
  {
    question: "How do I contact customer support?",
    answer:
      "You can contact customer support through the official phone number, email, live chat, mobile banking application, or a branch.",
    category: "Customer Service",
  },
  {
    question: "What are the customer service working hours?",
    answer:
      "Digital customer support availability depends on the channel. Check the official support information for current operating hours.",
    category: "Customer Service",
  },
  {
    question: "How do I file a complaint?",
    answer:
      "You can file a complaint through customer support, email, the mobile banking application where supported, or by visiting a branch.",
    category: "Customer Service",
  },
  {
    question: "How do I check the status of my complaint?",
    answer:
      "Contact customer support and provide your complaint reference number to request an update.",
    category: "Customer Service",
  },
  {
    question: "How do I get a bank statement?",
    answer:
      "You can request a statement through mobile banking, internet banking, customer service, or by visiting a branch.",
    category: "Customer Service",
  },
  {
    question: "Can I download my bank statement online?",
    answer:
      "Yes, electronic statements may be available through mobile or internet banking depending on the account and platform.",
    category: "Customer Service",
  },
  {
    question: "How do I dispute a transaction?",
    answer:
      "Contact customer support and provide the transaction date, amount, reference, and details of the dispute. The bank will investigate according to its procedures.",
    category: "Customer Service",
  },
  {
    question: "How do I request a transaction receipt?",
    answer:
      "You can usually view or download transaction receipts from mobile banking or internet banking. You may also request assistance from customer support.",
    category: "Customer Service",
  },
  {
    question: "How do I find my account number?",
    answer:
      "Your account number may be displayed in your mobile banking application, internet banking profile, account statement, or other official banking documents.",
    category: "Customer Service",
  },
  {
    question: "What should I do if I cannot access my account?",
    answer:
      "Contact customer support through an official channel. You may need to complete identity verification before access can be restored.",
    category: "Customer Service",
  },
  {
    question: "How do I request help from a bank branch?",
    answer:
      "Visit an available branch with the identification and documents relevant to your request. Staff can assist with supported banking services.",
    category: "Customer Service",
  },
  {
    question: "How do I provide feedback about the bank?",
    answer:
      "You can provide feedback through customer support, the bank's official website or app, email, or a branch.",
    category: "Customer Service",
  },
  {
    question: "How do I report a technical problem?",
    answer:
      "Report the issue through customer support and provide details such as the affected service, approximate time, error message, and transaction reference if applicable.",
    category: "Customer Service",
  },
  {
    question: "How do I request account assistance?",
    answer:
      "Contact customer support through an official channel or visit a branch. You may need to verify your identity before account-specific assistance is provided.",
    category: "Customer Service",
  },
  {
    question: "How do I contact the bank about an unauthorized transaction?",
    answer:
      "Contact customer support immediately through an official channel and provide the transaction details so the bank can begin an investigation.",
    category: "Customer Service",
  },

  // ============================================================
  // GENERAL BANKING
  // ============================================================
  {
    question: "What banking services are available?",
    answer:
      "Banking services may include accounts, cards, transfers, loans, savings, bill payments, digital banking, ATM services, and customer support.",
    category: "General Banking",
  },
  {
    question: "What is digital banking?",
    answer:
      "Digital banking allows customers to access banking services electronically through mobile applications, internet banking, USSD, and other digital channels.",
    category: "General Banking",
  },
  {
    question: "What is online banking?",
    answer:
      "Online banking allows customers to manage eligible banking services through a secure internet-based platform.",
    category: "General Banking",
  },
  {
    question: "What is mobile banking?",
    answer:
      "Mobile banking allows customers to access banking services using a smartphone application.",
    category: "General Banking",
  },
  {
    question: "What is an account number?",
    answer:
      "An account number is a unique identifier assigned to a customer's bank account and is used for receiving and managing transactions.",
    category: "General Banking",
  },
  {
    question: "What is an account statement?",
    answer:
      "An account statement is a record of transactions and balances associated with a bank account for a specified period.",
    category: "General Banking",
  },
  {
    question: "What is a bank transfer?",
    answer:
      "A bank transfer is an electronic movement of money from one bank account to another.",
    category: "General Banking",
  },
  {
    question: "What is an OTP?",
    answer:
      "OTP stands for One-Time Password. It is a temporary verification code used to authenticate certain banking activities.",
    category: "General Banking",
  },
  {
    question: "Why does the bank send transaction alerts?",
    answer:
      "Transaction alerts help customers monitor account activity and identify transactions they do not recognize.",
    category: "General Banking",
  },
  {
    question: "How do I stop unwanted transaction notifications?",
    answer:
      "Notification preferences may be managed through supported banking channels. Some security-related alerts may remain enabled for account protection.",
    category: "General Banking",
  },
  {
    question: "How do I update my notification preferences?",
    answer:
      "If supported, notification preferences can be changed through mobile or internet banking settings. Contact customer support if you need assistance.",
    category: "General Banking",
  },
  {
    question: "How can I keep my banking information safe?",
    answer:
      "Keep your passwords, PINs, OTPs, and other security credentials private. Use official banking applications and websites and report suspicious activity immediately.",
    category: "General Banking",
  },

  // ==================== DEBIT & CREDIT CARDS (additional) ====================
  { question: "How do I enable international transactions on my debit card?", answer: "Toggle 'International Transactions' on in the mobile app's Card Management settings, or visit a branch to request activation; this allows online and overseas POS/ATM usage.", category: "Cards" },
  { question: "What is a virtual debit card and how do I get one?", answer: "A virtual debit card is a card number generated instantly in the mobile app for safer online transactions without exposing your physical card details; create one under Cards > Virtual Card.", category: "Cards" },
  { question: "How do I freeze my debit card temporarily?", answer: "In the mobile app, go to Card Management and toggle 'Freeze Card' to instantly block transactions without cancelling the card, useful if you've misplaced it temporarily.", category: "Cards" },
  { question: "How do I apply for a credit card?", answer: "You need an active account, minimum monthly income, good credit history, and stable employment. Apply at a branch or via the mobile app with your ID and proof of income; approval takes 3-5 working days.", category: "Cards" },
  { question: "What is the grace period on my credit card?", answer: "The grace period is typically 25-30 days from the statement date; if you pay your full balance within this period, no interest is charged on purchases.", category: "Cards" },
  { question: "What happens if I miss a credit card payment?", answer: "A late payment fee is charged, interest continues to accrue, and missed payments are reported to credit bureaus, which can negatively affect your credit score and future borrowing ability.", category: "Cards" },
  { question: "How do I cancel my credit card?", answer: "Pay off any outstanding balance first, then request cancellation at a branch or through customer support; ensure you receive written confirmation that the account is closed.", category: "Cards" },
  { question: "Can I withdraw cash with my credit card?", answer: "Yes, cash advances are allowed at ATMs up to a set percentage of your credit limit, but they attract a cash advance fee and interest accrues immediately with no grace period.", category: "Cards" },

  // ==================== LOANS (additional types) ====================
  { question: "What is a mortgage loan and how does it work?", answer: "A mortgage loan lets you borrow funds to purchase or build a home, using the property itself as collateral, and repay through fixed monthly installments over a long tenor, often 5-20 years.", category: "Loans" },
  { question: "How much down payment is required for a mortgage?", answer: "A down payment of 20-30% of the property's value is typically required, though this can vary based on the mortgage product and your relationship with the bank.", category: "Loans" },
  { question: "How do I apply for an auto loan?", answer: "Apply at a branch or online with your ID, proof of income, a proforma invoice from the dealership, and a completed application form; approval typically takes 3-7 working days.", category: "Loans" },
  { question: "How much down payment is required for an auto loan?", answer: "A down payment of 20-40% of the vehicle's cost is typically required, with the remaining balance financed and repaid in monthly installments over 1-5 years.", category: "Loans" },
  { question: "How do I apply for an education loan?", answer: "Apply at a branch or through the mobile app with an admission letter, tuition fee schedule, your or your sponsor's proof of income, and ID; approval typically takes 5-7 working days.", category: "Loans" },
  { question: "What is an overdraft facility?", answer: "An overdraft allows you to withdraw more than your available balance up to an approved limit, useful for managing short-term cash flow gaps, with interest charged only on the amount utilized.", category: "Loans" },
  { question: "What is the interest rate on business loans?", answer: "Business loan rates typically range from 20% to 30% per annum depending on the loan size, tenor, collateral offered, and the business's risk profile.", category: "Loans" },
  { question: "Do I need collateral for a business loan?", answer: "Larger business loans usually require collateral such as property, equipment, or a fixed deposit, while smaller SME loans may be available on an unsecured basis with a strong guarantor.", category: "Loans" },

  // ==================== MOBILE & INTERNET BANKING (additional) ====================
  { question: "How do I enable biometric login on the mobile app?", answer: "Go to Settings > Security > Biometric Authentication, toggle it on, and verify your identity with your password or OTP to enable fingerprint or facial recognition login.", category: "Digital Banking" },
  { question: "Why does my mobile app keep logging me out?", answer: "For security, the app automatically logs out after a period of inactivity, usually 2-5 minutes; enable biometric login for quicker re-access without retyping your password.", category: "Digital Banking" },
  { question: "How do I add a beneficiary in internet banking?", answer: "Go to Beneficiary Management, select 'Add New', enter the recipient's account details and bank, and confirm with an OTP; the beneficiary is then available for future transfers.", category: "Digital Banking" },
  { question: "What should I do if my internet banking account is locked?", answer: "This usually happens after multiple failed login attempts; contact customer support or use the self-service unlock option via OTP verification to regain access.", category: "Digital Banking" },
  { question: "Can I stop a cheque through internet banking?", answer: "Yes, go to Cheque Services > Stop Payment, enter the cheque number and details, and confirm the request; a stop payment fee may apply.", category: "Digital Banking" },
  { question: "What should I do if my USSD PIN is not working?", answer: "Ensure you're dialing from your registered number; if the PIN still fails after a few attempts, visit a branch or call customer support to reset your USSD PIN.", category: "Digital Banking" },
  { question: "Does USSD banking work while roaming internationally?", answer: "USSD codes generally only work on the local telecom network they were issued for and typically will not function while roaming abroad; use the mobile or internet banking app instead when traveling.", category: "Digital Banking" },

  // ==================== FEES & CHARGES ====================
  { question: "What fees are charged for maintaining a savings account?", answer: "Basic savings accounts typically have no monthly maintenance fee, though some premium tiers or accounts below the minimum balance may attract a small monthly charge; check our fee schedule for details.", category: "Fees & Charges" },
  { question: "Are there charges for ATM withdrawals?", answer: "Withdrawals from our own ATMs are usually free, while using another bank's ATM may attract a small fee after a limited number of free monthly withdrawals; charges are shown on your receipt or app.", category: "Fees & Charges" },
  { question: "What is Stamp Duty and why is it charged?", answer: "Stamp Duty is a government-mandated charge applied to electronic transfers above a certain threshold, remitted to the government rather than retained by the bank, in line with applicable tax laws.", category: "Fees & Charges" },
  { question: "How much does it cost to replace a lost debit card?", answer: "A card replacement fee, typically a modest flat amount, applies when reissuing a lost, stolen, or damaged card; the fee is deducted from your account upon card collection.", category: "Fees & Charges" },
  { question: "Where can I find the full list of bank charges?", answer: "The complete fee schedule is published on our website, available at any branch, and can also be requested through customer support or downloaded within the mobile app's Help section.", category: "Fees & Charges" },
  { question: "How are foreign transaction fees calculated?", answer: "Foreign transactions typically attract a percentage-based fee (often 1-3%) on top of the converted amount at the prevailing exchange rate, applied when using your card abroad or for online foreign purchases.", category: "Fees & Charges" },

  // ==================== SECURITY & FRAUD (additional) ====================
  { question: "What should I do if I receive a phishing email or SMS pretending to be from the bank?", answer: "Do not click any links or provide personal information. Report the message to our fraud desk via email or hotline, and delete it; we will never ask for your PIN or password via email or SMS.", category: "Fraud & Security" },
  { question: "What is a SIM swap scam and how do I protect myself?", answer: "A SIM swap scam occurs when a fraudster convinces your telecom provider to transfer your number to their SIM, intercepting your OTPs. Protect yourself by setting a PIN with your telecom provider and monitoring for sudden loss of network signal.", category: "Fraud & Security" },
  { question: "What is card skimming and how can I avoid it?", answer: "Card skimming involves criminals capturing your card data using a hidden device on ATMs or POS terminals; protect yourself by covering the keypad when entering your PIN and inspecting card slots for tampering.", category: "Fraud & Security" },
  { question: "How do I report identity theft related to my bank account?", answer: "Contact our fraud desk immediately, freeze the affected account, file a police report, and provide any evidence of the identity theft; we will investigate and help secure your account.", category: "Fraud & Security" },
  { question: "How does the bank verify my identity for high-risk transactions?", answer: "High-risk transactions, such as large transfers or new beneficiary additions, may require additional verification like biometric confirmation, a callback, or an in-branch visit for extra security.", category: "Fraud & Security" },

  // ==================== ATM & POS (additional) ====================
  { question: "Can I deposit cash at an ATM?", answer: "Yes, select cash deposit ATMs accept cash deposits directly into your account; insert your card, select Cash Deposit, and follow the prompts to insert your notes for immediate crediting.", category: "ATM & POS" },
  { question: "Can I withdraw cash without my card using the mobile app?", answer: "Yes, some ATMs support cardless withdrawal by generating a one-time code in the mobile app that you enter at the ATM along with your PIN to dispense cash.", category: "ATM & POS" },
  { question: "How do I report a suspicious device attached to an ATM?", answer: "Do not use the ATM. Immediately report it to our fraud desk or customer support hotline with the ATM's location so it can be inspected and secured promptly.", category: "ATM & POS" },
  { question: "How do I get a POS terminal for my business?", answer: "Apply through a branch or our business banking portal with your business registration documents; approval and terminal delivery typically take 5-10 working days after a merchant account is set up.", category: "ATM & POS" },
  { question: "Can I withdraw cash from a POS terminal (cashback)?", answer: "Yes, many agent and merchant POS terminals offer cashback withdrawal services; insert your card, select Cashback/Withdrawal, enter the amount and your PIN to receive cash.", category: "ATM & POS" },

  // ==================== BVN & KYC (additional) ====================
  { question: "What are the different KYC tiers for bank accounts?", answer: "Tier 1 accounts have minimal documentation and lower transaction limits, Tier 2 requires more identification with moderate limits, and Tier 3 requires full documentation with the highest transaction limits.", category: "BVN & KYC" },
  { question: "How do I upgrade my account from Tier 1 to Tier 3?", answer: "Visit a branch with a valid ID, proof of address (utility bill), your BVN, and a passport photograph; once verified, your account tier and transaction limits are upgraded accordingly.", category: "BVN & KYC" },
  { question: "How do I retrieve a forgotten BVN?", answer: "Dial the designated national BVN USSD code, visit any bank branch with a valid ID, or use the BVN retrieval option in the mobile app if available, following the identity verification steps.", category: "BVN & KYC" },
  { question: "Can I have one BVN linked to multiple banks?", answer: "Yes, your BVN is a universal identifier meant to be linked across all your accounts at different banks, helping to prevent identity fraud and duplicate account issues industry-wide.", category: "BVN & KYC" },

  // ==================== SAVINGS & INVESTMENTS (additional) ====================
  { question: "How do I set up automatic savings?", answer: "In the mobile app, go to Savings, select 'Create Plan', choose an amount and frequency, and the system will automatically debit your linked account on schedule.", category: "Savings & Deposits" },
  { question: "Can I use my fixed deposit as loan collateral?", answer: "Yes, fixed deposits can serve as collateral for a loan, usually allowing you to borrow up to 80-90% of the deposit value while the deposit remains lien-marked until the loan is repaid.", category: "Savings & Deposits" },
  { question: "What investment products does the bank offer?", answer: "We offer treasury bills, fixed deposits, mutual funds, bonds, and wealth management portfolios tailored to different risk appetites and investment horizons; speak with a wealth advisor to find the right fit.", category: "Savings & Deposits" },
  { question: "How do I invest in treasury bills through the bank?", answer: "Visit a branch or use internet banking's Investment section to specify the amount and tenor (91, 182, or 364 days); the bill is purchased at a discount and matures at face value.", category: "Savings & Deposits" },

  // ==================== CHEQUES & STANDING ORDERS ====================
  { question: "How do I request a cheque book?", answer: "Request through the mobile app, internet banking, or at a branch; it is typically ready for collection within 5-7 working days, subject to a small issuance fee.", category: "General Banking" },
  { question: "How long does it take for a cheque to clear?", answer: "Local cheques typically clear within 24-48 hours, while cheques drawn on other banks or from different clearing zones may take up to 3-5 working days depending on the clearing house cycle.", category: "General Banking" },
  { question: "What is a standing order and how do I set one up?", answer: "A standing order automatically transfers a fixed amount to a specified beneficiary on a set schedule. Set it up via internet banking, the mobile app, or a branch by specifying the amount, frequency, and duration.", category: "General Banking" },
  { question: "What is a direct debit mandate?", answer: "A direct debit mandate authorizes a third party, such as a utility company or lender, to automatically collect payments from your account; you must sign or digitally approve the mandate before collections begin.", category: "General Banking" },

  // ==================== FOREIGN EXCHANGE & DIASPORA ====================
  { question: "How do I buy foreign currency from the bank?", answer: "Visit a branch with your ID and a valid reason for the purchase (travel, tuition, medical, etc.), subject to regulatory documentation requirements and available forex allocation limits.", category: "International Banking" },
  { question: "How do I receive money from abroad into my account?", answer: "Share your account number, full name, our bank's SWIFT code, and branch address with the sender; funds typically arrive within 1-5 business days depending on the originating country and correspondent banks.", category: "International Banking" },
  { question: "Can I open a diaspora account while living abroad?", answer: "Yes, we offer diaspora accounts that can be opened remotely with certified copies of your ID, proof of foreign address, and BVN; some paperwork may be completed through our diaspora banking portal.", category: "International Banking" },

  // ==================== DIGITAL WALLET & QR PAYMENTS ====================
  { question: "What is a digital wallet and how do I set one up?", answer: "A digital wallet is an in-app balance you can fund from your bank account for quick payments; set it up under Wallet in the mobile app and fund it via transfer, card, or USSD.", category: "Digital Banking" },
  { question: "How do I generate a QR code to receive payments?", answer: "Go to Scan to Pay > My QR Code in the app to generate a personal or merchant QR code that others can scan to send you money directly.", category: "Digital Banking" },
  { question: "How do I pay a merchant using a QR code?", answer: "Open the app, select Scan to Pay, scan the merchant's QR code, confirm the amount if not pre-filled, and authorize with your PIN or biometrics to complete the payment.", category: "Digital Banking" },
];

async function main() {
  console.log("Seeding database...\n");

  // ==================== Admin ====================
  const adminPassword = await bcrypt.hash("admin123", 10);
  await prisma.admin.upsert({
    where: { email: "admin@bankchat.com" },
    update: {},
    create: {
      email: "admin@bankchat.com",
      passwordHash: adminPassword,
      role: "admin",
    },
  });
  console.log("Admin created:");
  console.log("  Email: admin@bankchat.com");
  console.log("  Password: admin123\n");

  // ==================== Sample User ====================
  const userPassword = await bcrypt.hash("user123", 10);
  await prisma.user.upsert({
    where: { email: "user@test.com" },
    update: {},
    create: {
      email: "user@test.com",
      password: userPassword,
      name: "Test User",
    },
  });
  console.log("Sample user created:");
  console.log("  Email: user@test.com");
  console.log("  Password: user123\n");

  // ==================== FAQ Knowledge Base ====================
  console.log(`Seeding ${faqs.length} FAQs...\n`);

  for (const faq of faqs) {
    const existing = await prisma.faq.findFirst({
      where: { question: faq.question },
    });
    if (!existing) {
      await prisma.faq.create({ data: faq });
    }
  }

  const faqCount = await prisma.faq.count();
  console.log(`FAQs in database: ${faqCount}\n`);

  // Log categories
  const categories = await prisma.faq.groupBy({
    by: ["category"],
    _count: true,
  });
  console.log("FAQs by category:");
  for (const cat of categories) {
    console.log(`  ${cat.category}: ${cat._count}`);
  }
  console.log("");

  console.log("Seeding complete!\n");
  console.log("========================================");
  console.log("Login credentials:");
  console.log("========================================");
  console.log("Admin:  admin@bankchat.com / admin123");
  console.log("User:   user@test.com / user123");
  console.log("========================================\n");
}

main()
  .catch((e) => {
    console.error("Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
