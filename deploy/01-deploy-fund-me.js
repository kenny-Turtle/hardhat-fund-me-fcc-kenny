const { network } = require("hardhat");
const {
  networkConfig,
  developmentChains,
} = require("../helper-hardhat-config");
const { verify } = require("../utils/verify");

module.exports = async ({ getNamedAccounts, deployments }) => {
  const { deploy, log } = deployments;
  const { deployer } = await getNamedAccounts();
  const chainId = network.config.chainId;

  // 核心逻辑：本地网络用Mock地址，测试网络用真实喂价地址
  let ethUsdPriceFeedAddress;
  if (developmentChains.includes(network.name)) {
    log("本地网络，使用Mock价格喂价地址");
    // 本地网络，获取已部署的Mock合约
    const mockV3Aggregator = await deployments.get("MockV3Aggregator");
    ethUsdPriceFeedAddress = mockV3Aggregator.address;
  } else {
    log(`测试网${network.name}，使用真实喂价地址`);
    // 测试网：从配置中获取真实喂价地址
    ethUsdPriceFeedAddress = networkConfig[chainId]["ethUsdPriceFeed"];
  }

  // 部署FundMe合约
  log("部署FundMe合约中。。。");
  const fundMe = await deploy("FundMe", {
    from: deployer,
    log: true,
    args: [ethUsdPriceFeedAddress],
    waitConfirmations: network.config.blockConfirmations || 1,
  });
  log(`FundMe合约部署完成，地址：${fundMe.address}`);
  log("----------------------------------------------------");

  // 测试网络环境下，部署后自动进行验证（本地网络跳过）(因为网络问题，这里的etherscan token会超时，暂时注释掉)
  // if (
  //   !developmentChains.includes(network.name) &&
  //   process.env.ETHERSCAN_API_KEY
  // ) {
  //   log("验证合约中。。。");
  //   await verify(fundMe.address, [ethUsdPriceFeedAddress]);
  // }
};

module.exports.tags = ["all", "fundme"];
