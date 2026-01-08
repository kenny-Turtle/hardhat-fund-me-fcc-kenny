// 1. 导入依赖插件
require("@nomiclabs/hardhat-waffle"); // 集成Waffle测试框架
require("@nomiclabs/hardhat-etherscan"); // Etherscan合约验证
require("hardhat-deploy"); // 高级部署插件
require("hardhat-gas-reporter"); // Gas消耗报告
require("solidity-coverage"); // 代码覆盖率
require("dotenv").config(); // 环境变量管理
require("./tasks/block-number");
require("./tasks/query-fund-data");
require("./tasks/fund-task");
require("./tasks/withdraw-task");
require("./tasks/get-balance");

// 2. 从 .env 文件中读取配置（避免硬编码敏感信息）
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const SEPOLIA_RPC_URL = process.env.SEPOLIA_RPC_URL;
const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY;
const COINMARKETCAP_API_KEY = process.env.COINMARKETCAP_API_KEY;

// 3. 导出Hardhat配置
module.exports = {
  // 3.1 solidity编译器版本，要与progma一致
  solidity: {
    compilers: [{ version: "0.8.17" }, { version: "0.6.6" }],
  },

  // 3.2 网络配置（本地/测试）
  networks: {
    // Sepolia测试网络配置
    sepolia: {
      url: SEPOLIA_RPC_URL, // RPC 地址
      accounts: [PRIVATE_KEY], // 部署账户私钥
      chainId: 11155111, // Sepolia链ID（固定）
      blockConfirmations: 6, // 部署后等待6个区块确认（确保上链）
    },
    // 本地网络（npx hardhat node启动）
    localhost: {
      url: "http://127.0.0.1:8545", // 本地节点默认地址
      chainId: 31337, // 本地链ID（固定）
      // accounts自动由Hardhat提供
    },
    // hardhat内置网络配置（默认，无需启动节点）
    hardhat: {
      chainId: 31337, // Hardhat链ID（固定）
      // accounts自动由Hardhat提供
    },
    // 本地Ganache网络配置（可选）
    ganache: {
      url: "http://127.0.0.1:7545", // Ganache默认地址
      chainId: 1337, // Ganache链ID（固定）
      // accounts: [
      //   "0xb54eb7bdd5a503a73a685ae9388988c966874f65281affc835330f01d0fd9da9",
      // ],
      accounts:["0x1eda3b6105b63d7136032f536bf048bb463f0315f1d3a7302f12a6f4afbfc354"],
    },
  },

  // 3.3 Etherscan合约验证配置
  etherscan: {
    apiKey: ETHERSCAN_API_KEY, // Etherscan API Key
  },

  // 3.4 Gas报告配置
  gasReporter: {
    enabled: true, // 启用Gas报告
    outputFile: "gas-report.txt",
    noColor: true, // 禁用颜色输出（避免在终端中显示颜色）
    currency: "USD", // 报告货币单位
    coinmarketcap: COINMARKETCAP_API_KEY, // Coinmarketcap API Key（获取实时Gas价格）
    token: "ETH", // 报告Gas成本单位（ETH）
  },

  // 3.5 命名账户（简化部署脚本）
  namedAccounts: {
    deployer: {
      default: 0, // 默认情况下，使用第一个账户作为部署者
      11155111: 0, // 在Sepolia网络上，也使用第一个账户作为部署者
    },
  },
};
