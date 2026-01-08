// 导入Hardhat内置函数+配置
const { network } = require("hardhat");
const {
  developmentChains,
  DECIMALS,
  INITIAL_ANSWER,
} = require("../helper-hardhat-config");

// Hardhat-deploy插件的核心导出格式
module.exports = async ({ getNamedAccounts, deployments }) => {
  // 解构部署工具 deploy（部署合约） log（日志打印）
  const { deploy, log } = deployments;
  // 获取命名账户 deployer（部署者）
  const { deployer } = await getNamedAccounts();
  // 获取当前网络ID
  const chainId = network.config.chainId;

  // 仅在本地开发网络上部署Mock合约
  if (developmentChains.includes(network.name)) {
    log("本地网络检测到，开始部署Mock合约...", network.name);
    // 部署MockV3Aggregator合约（模拟价格喂价合约）
    await deploy("MockV3Aggregator", {
      contract: "MockV3Aggregator", // 合约名称
      from: deployer, // 部署者地址
      log: true, // 启用日志打印
      args: [DECIMALS, INITIAL_ANSWER], // 构造函数参数（小数位，初始价格）
    });
    log("Mock合约部署完成！-----------------------");
    log("----------------------------------------------------");
  }
};

// 部署标签：执行yarn hardhat deploy --tags mocks 可单独部署这个脚本
module.exports.tags = ["all", "mocks"];
