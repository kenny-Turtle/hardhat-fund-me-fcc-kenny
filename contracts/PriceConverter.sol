// SPDX-License-Identifier: MIT

pragma solidity ^0.8.17;

// 导入Chainlink价格喂价接口（从npm包中导入）
import "@chainlink/contracts/src/v0.8/interfaces/AggregatorV3Interface.sol";

// 库合约： 仅包含纯函数，用于复用代码
library PriceConverter {
    // 函数1: 获取ETH/USD最新价格（调用Chainlink喂价合约）
    function getPrice(
        AggregatorV3Interface priceFeed
    ) internal view returns (uint256) {
        // Chainlink喂价接口的核心方法：获取最新价格
        (, int256 answer, , , ) = priceFeed.latestRoundData();
        // answer是8位小数（如果价格是3000.00000000美元），转换为18位小数（与ETH的最小单位wei一致）
        return uint256(answer * 1e10); // 1**10 = 100
    }

    // 函数2: 将ETh金额转换为USD金额
    function getConversionRate(
        uint256 ethAmount,
        AggregatorV3Interface priceFeed
    ) internal view returns (uint256) {
        uint256 ethPrice = getPrice(priceFeed); // 获取ETH价格，单位：USD，18位小数
        uint256 ethAmountInUsd = (ethPrice * ethAmount) / 1e18; // 计算ETH金额对应的USD金额，调整小数位
        return ethAmountInUsd;
    }
}
