import React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Flex, Input, IconButton } from '../../../../components/ui';

export default function TokenInput({ value, onChange, placeholder, tokenKey, showTokens, toggleTokenVisibility }) {
  return (
    <Flex gap={0} className="relative">
      <Input
        type={showTokens[tokenKey] ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        className="pr-10"
        placeholder={placeholder}
      />
      <IconButton
        icon={showTokens[tokenKey] ? EyeOff : Eye}
        onClick={() => toggleTokenVisibility(tokenKey)}
        variant="ghost"
        className="absolute right-2 top-1/2 -translate-y-1/2"
      />
    </Flex>
  );
}
