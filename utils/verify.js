const { run } = require("hardhat");

/**
 * 合约验证函数
 * @param {string} contractAddress - 已部署合约地址
 * @param {Array} args - 构造函数参数数组
 */
const verify = async (contractAddress, args) => {
  console.log("验证合约中。。。");
  try {
    // 执行Hardhat验证命令
    await run("verify:verify", {
      address: contractAddress,
      constructorArguments: args,
    });
    console.log("合约验证成功！");
  } catch (e) {
    if (e.message.toLowerCase().includes("already verified")) {
      console.log("合约已验证，无需重复验证");
    } else {
      console.log("合约验证失败：", e);
    }
  }
};

module.exports = { verify };
