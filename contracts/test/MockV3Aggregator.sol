// SPDX-License-Identifier: MIT
pragma solidity ^0.6.6; // 与Chainlink官方MockV3Aggregator合约版本一致

// 复制Chainlink官方MockV3Aggregator合约代码
contract MockV3Aggregator {
    uint8 public decimals;
    int256 public answer;

    constructor(uint8 _decimals, int256 _initialAnswer) public {
        decimals = _decimals;
        answer = _initialAnswer;
    }

    function latestRoundData()
        external
        view
        returns (
            uint80 roundId,
            int256 _answer,
            uint256 startedAt,
            uint256 updatedAt,
            uint80 answeredInRound
        )
    {
        return (0, this.answer(), 0, 0, 0);
    }
}