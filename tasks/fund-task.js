const { task } = require("hardhat/config");

// 通用工具函数：通过私钥获取Signer
async function getSignerByPrivateKey(hre, privatekey) {
  const provider = hre.ethers.provider;
  const signer = new hre.ethers.Wallet(privatekey, provider);
  return signer;
}

// Fund Task：动态指定私钥+合约地址捐赠
task("fund-task", "向指定FundMe合约捐赠ETH（支持任意账户）")
  .addParam("privatekey", "捐赠者的私钥")
  .addParam("contractaddress", "FundMe合约地址 ")
  .addOptionalParam("amount", "捐赠金额（单位：ETH，默认0.1）", "0.1")
  .setAction(async (taskArgs, hre) => {
    const { privatekey, contractaddress, amount } = taskArgs;

    // 通过私钥获取捐赠者Signer（无需修改hardhat.config.js)
    const funderSigner = await getSignerByPrivateKey(hre, privatekey);
    console.log(`使用地址 ${funderSigner.address} 进行捐赠`);

    // 关联目标合约
    const fundMe = await hre.ethers.getContractAt(
      "FundMe",
      contractaddress,
      funderSigner
    );
    console.log(`关联到FundMe合约，地址：${fundMe.address}`);

    // 执行捐赠
    const amountWei = hre.ethers.utils.parseEther(amount);
    console.log(`捐赠金额：${amount} ETH (${amountWei} Wei)`);
    const txResponse = await fundMe.fund({ value: amountWei });
    console.log("交易已发送，等待确认...");
    await txResponse.wait(1);
    console.log("捐赠成功！");

    // 验证捐赠结果
    const fundedAmount = await fundMe.getAddressToAmountFunded(
      funderSigner.address
    );
    console.log(
      `地址 ${
        funderSigner.address
      } 累计捐赠金额：${hre.ethers.utils.formatEther(fundedAmount)} ETH`
    );
  });

module.exports = {};
