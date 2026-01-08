const { task } = require("hardhat/config");

// 通用工具函数：通过私钥获取Signer
async function getSignerByPrivateKey(hre, privateKey) {
  const provider = hre.ethers.provider;
  const signer = new hre.ethers.Wallet(privateKey, provider);
  return signer;
}

task("withdraw-task", "从指定FundMe合约提取ETH（仅合约部署者可执行")
  .addParam("privatekey", "合约部署者私钥")
  .addParam("contractaddress", "FundMe合约地址")
  .setAction(async (taskArgs, hre) => {
    const { privatekey, contractaddress } = taskArgs;

    const callerSigner = await getSignerByPrivateKey(hre, privatekey);
    console.log(`使用用户地址 ${callerSigner.address} 提取合约资金`);

    const fundMe = await hre.ethers.getContractAt(
      "FundMe",
      contractaddress,
      callerSigner
    );
    console.log(`关联到FundMe合约，地址：${fundMe.address}`);

    // 提取前进行校验
    const contractOwner = await fundMe.getOwner();
    if (contractOwner.toLowerCase() !== callerSigner.address.toLowerCase()) {
      console.error("❌ 提现失败：只有合约部署者才能执行提现操作！");
      return;
    }

    const contractBalance = await hre.ethers.provider.getBalance(
      contractaddress
    );
    console.log(
      `合约当前余额：${hre.ethers.utils.formatEther(contractBalance)} ETH`
    );
    console.log("正在执行提现操作...");
    const txResponse = await fundMe.withdraw();
    console.log("提现交易已发送，等待确认...");
    await txResponse.wait(1);
    console.log("提现成功！");
  });

module.exports = {};
