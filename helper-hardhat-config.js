// 不同网络的 Chainlink ETH/USD 价格喂价地址
const networkConfig = {
  // Sepolia 测试网络
  11155111: {
    ethUsdPriceFeed: "0x694AA1769357215DE4FAC081bf1f309aDC325306", // Sepolia固定地址
  },
  // 主网 （示例, 不用部署）
  1: {
    name: "mainnet",
    ethUsdPriceFeed: "0x5f4eC3Df9cbd43714FE83973a84184277E600B01",
  },
  // 本地网络 (无真实喂价，用Mock)
  31337: {
    name: "localhost",
  },
};

// 需要部署Mock的网络（本地网络）
const developmentChains = ["localhost", "hardhat", "ganache"];

// Mock合约的参数（8位小数，初始价格2000 USD/ETH）
const DECIMALS = 8;
const INITIAL_ANSWER = 200000000000; // 2000 * 10^8

// 导出配置，供其他脚本使用
module.exports = {
  networkConfig,
  developmentChains,
  DECIMALS,
  INITIAL_ANSWER,
};
