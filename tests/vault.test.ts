import { describe, it, expect } from 'vitest';
import { Vault } from '../src/vault.js';

describe('Vault', () => {
  it('stores and restores mappings', () => {
    const vault = new Vault();
    vault.store('john@test.com', '[EMAIL_1]', 'EMAIL');
    expect(vault.restore('Your email is [EMAIL_1].')).toBe('Your email is john@test.com.');
  });

  it('handles multiple mappings', () => {
    const vault = new Vault();
    vault.store('john@test.com', '[EMAIL_1]', 'EMAIL');
    vault.store('555-123-4567', '[PHONE_1]', 'PHONE');
    const result = vault.restore('Email [EMAIL_1] or call [PHONE_1].');
    expect(result).toBe('Email john@test.com or call 555-123-4567.');
  });

  it('getReplacementFor returns existing mapping', () => {
    const vault = new Vault();
    vault.store('john@test.com', '[EMAIL_1]', 'EMAIL');
    expect(vault.getReplacementFor('john@test.com')).toBe('[EMAIL_1]');
    expect(vault.getReplacementFor('unknown')).toBeUndefined();
  });

  it('getEntries returns all entries', () => {
    const vault = new Vault();
    vault.store('john@test.com', '[EMAIL_1]', 'EMAIL');
    vault.store('555-123-4567', '[PHONE_1]', 'PHONE');
    expect(vault.getEntries()).toHaveLength(2);
  });

  it('getMapping returns a copy', () => {
    const vault = new Vault();
    vault.store('john@test.com', '[EMAIL_1]', 'EMAIL');
    const map = vault.getMapping();
    expect(map.size).toBe(1);
    expect(map.get('[EMAIL_1]')?.original).toBe('john@test.com');
  });

  it('clear removes all mappings', () => {
    const vault = new Vault();
    vault.store('john@test.com', '[EMAIL_1]', 'EMAIL');
    vault.clear();
    expect(vault.getEntries()).toHaveLength(0);
    expect(vault.restore('[EMAIL_1]')).toBe('[EMAIL_1]');
  });

  it('export and import round-trip', () => {
    const vault1 = new Vault();
    vault1.store('john@test.com', '[EMAIL_1]', 'EMAIL');
    vault1.store('555-123-4567', '[PHONE_1]', 'PHONE');
    const exported = vault1.export();

    const vault2 = new Vault();
    vault2.import(exported);
    expect(vault2.restore('[EMAIL_1] and [PHONE_1]')).toBe('john@test.com and 555-123-4567');
  });

  it('restores multiple occurrences of same token', () => {
    const vault = new Vault();
    vault.store('john@test.com', '[EMAIL_1]', 'EMAIL');
    expect(vault.restore('[EMAIL_1] and [EMAIL_1]')).toBe('john@test.com and john@test.com');
  });
});
