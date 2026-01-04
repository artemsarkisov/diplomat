/**
 * Test script for new AI providers
 * Tests xAI Grok, Mistral, DeepSeek, and MiniMax integrations
 */

const { LLMProviderFactory } = require('./dist/llm/provider-factory');
const { LLMModel } = require('./dist/llm/types');
const { loadConfig } = require('./dist/config/config');

async function testProvider(providerName, model, apiKey) {
  if (!apiKey) {
    console.log(`⏭️  Skipping ${providerName} - no API key configured`);
    return;
  }

  console.log(`\n🧪 Testing ${providerName} (${model})...`);

  try {
    const config = {
      model: model,
      apiKey: apiKey,
      maxTokens: 100,
      temperature: 0.7,
    };

    const provider = LLMProviderFactory.createProvider(config);
    console.log(`✓ Provider created: ${provider.name}`);

    const systemPrompt = "You are a helpful assistant. Respond in 1-2 sentences.";
    const userMessage = "Say 'Hello from " + providerName + "!' and nothing else.";

    console.log(`  Calling API...`);
    const startTime = Date.now();
    const response = await provider.generateResponse(systemPrompt, userMessage);
    const duration = Date.now() - startTime;

    console.log(`✅ ${providerName} test passed (${duration}ms)`);
    console.log(`  Response: ${response}`);

    return true;
  } catch (error) {
    console.error(`❌ ${providerName} test failed:`, error.message);
    return false;
  }
}

async function main() {
  console.log('🚀 Testing New AI Provider Integrations\n');
  console.log('=' .repeat(50));

  try {
    const config = loadConfig();
    console.log('✓ Configuration loaded\n');

    const tests = [
      {
        name: 'xAI Grok',
        model: LLMModel.XAI_GROK_2,
        apiKey: config.llm.xaiApiKey,
      },
      {
        name: 'Mistral AI',
        model: LLMModel.MISTRAL_LARGE,
        apiKey: config.llm.mistralApiKey,
      },
      {
        name: 'DeepSeek',
        model: LLMModel.DEEPSEEK_CHAT,
        apiKey: config.llm.deepseekApiKey,
      },
      {
        name: 'MiniMax',
        model: LLMModel.MINIMAX_ABAB6_5,
        apiKey: config.llm.minimaxApiKey,
      },
    ];

    const results = [];
    for (const test of tests) {
      const result = await testProvider(test.name, test.model, test.apiKey);
      if (result !== undefined) {
        results.push({ name: test.name, success: result });
      }
    }

    console.log('\n' + '='.repeat(50));
    console.log('\n📊 Test Summary:');

    const tested = results.filter(r => r.success !== undefined);
    const passed = results.filter(r => r.success === true);
    const failed = results.filter(r => r.success === false);

    if (tested.length === 0) {
      console.log('⚠️  No providers were tested (no API keys configured)');
      console.log('\nTo test providers, add API keys to .env:');
      console.log('  XAI_API_KEY=your-xai-key');
      console.log('  MISTRAL_API_KEY=your-mistral-key');
      console.log('  DEEPSEEK_API_KEY=your-deepseek-key');
      console.log('  MINIMAX_API_KEY=your-minimax-key');
    } else {
      console.log(`  Total tested: ${tested.length}`);
      console.log(`  ✅ Passed: ${passed.length}`);
      console.log(`  ❌ Failed: ${failed.length}`);

      if (failed.length > 0) {
        console.log('\n  Failed providers:');
        failed.forEach(r => console.log(`    - ${r.name}`));
      }
    }

    console.log('\n✨ Testing complete!\n');
    process.exit(failed.length > 0 ? 1 : 0);

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

main();
