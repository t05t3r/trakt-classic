/**
 * Generator for creating platform-specific internationalization resources
 * from meta message definitions using a factory pattern.
 */

import { GeneratorFactory } from '../factory/GeneratorFactory.ts';
import type { GenerationResult } from '../model/GenerationResult.ts';
import type { MetaMessages } from '../model/MetaMessages.ts';
import type { Platform } from '../model/Platform.ts';
import { firstItem } from '../utils/firstItem.ts';

/**
 * Main generator class that orchestrates platform-specific generation
 */
export class I18nGenerator {
  private readonly _metaMessages: MetaMessages[];

  constructor(metaMessages: MetaMessages[]) {
    this._metaMessages = metaMessages;
  }

  /**
   * Generate resources for specified platforms
   */
  async generatePlatforms(
    platforms: Platform[],
    outputDir: string,
  ): Promise<GenerationResult[]> {
    const results: GenerationResult[] = [];

    for (const platform of platforms) {
      const generator = GeneratorFactory.create(platform);
      const platformResults = await generator.generate(
        this._metaMessages,
        outputDir,
      );
      results.push(...platformResults);
    }

    return results;
  }

  /**
   * Generate resources for all enabled platforms
   */
  generateAll(outputDir: string): Promise<GenerationResult[]> {
    const enabledPlatforms = GeneratorFactory.getEnabledPlatforms(
      firstItem(this._metaMessages),
    );
    return this.generatePlatforms(enabledPlatforms, outputDir);
  }
}
