/**
 * Test Qwen models via OpenRouter
 */

const { LLMProviderFactory } = require('./dist/llm/provider-factory');
const { LLMModel } = require('./dist/llm/types');
const { loadConfig } = require('./dist/config/config');

async function testQwenModel(model) {
  console.log(`\n🧪 Testing ${model}...`);

  try {
    const config = loadConfig();

    if (!config.llm.openrouterApiKey) {
      console.log('⏭️  Skipping - no OpenRouter API key configured');
      return;
    }

    const providerConfig = {
      model: model,
      apiKey: config.llm.openrouterApiKey,
      maxTokens: 100,
      temperature: 0.7,
    };

    const provider = LLMProviderFactory.createProvider(providerConfig);
    console.log(`✓ Provider created: ${provider.name}`);

    const systemPrompt = "You are a helpful assistant. Respond in 1-2 sentences.";
    const userMessage = "Say 'Hello from Qwen!' and nothing else.";

    console.log(`  Calling OpenRouter API...`);
    const startTime = Date.now();
    const response = await provider.generateResponse(systemPrompt, userMessage);
    const duration = Date.now() - startTime;

    console.log(`✅ ${model} test passed (${duration}ms)`);
    console.log(`  Response: ${response}`);

    return true;
  } catch (error) {
    console.error(`❌ ${model} test failed:`, error.message);
    return false;
  }
}

async function main() {
  console.log('🚀 Testing Qwen Models via OpenRouter\n');
  console.log('=' .repeat(50));

  const models = [
    LLMModel.QWEN_2_5_72B,
  ];

  const results = [];
  for (const model of models) {
    const result = await testQwenModel(model);
    if (result !== undefined) {
      results.push({ model, success: result });
    }
  }

  console.log('\n' + '='.repeat(50));
  console.log('\n📊 Test Summary:');

  const tested = results.filter(r => r.success !== undefined);
  const passed = results.filter(r => r.success === true);
  const failed = results.filter(r => r.success === false);

  if (tested.length === 0) {
    console.log('⚠️  No models were tested');
  } else {
    console.log(`  Total tested: ${tested.length}`);
    console.log(`  ✅ Passed: ${passed.length}`);
    console.log(`  ❌ Failed: ${failed.length}`);

    if (failed.length > 0) {
      console.log('\n  Failed models:');
      failed.forEach(r => console.log(`    - ${r.model}`));
    }
  }

  console.log('\n✨ Testing complete!\n');
  process.exit(failed.length > 0 ? 1 : 0);
}

main();
