import {Card, Flex, Stack, Text, TextInput} from '@sanity/ui';
import {set, unset, type ObjectInputProps} from 'sanity';
import {clampScore, formatMatchLabel, type MatchResult} from './matchScore.logic';

/** Inline "Home [n]–[n] Away · competition" editor for stadiumVisit.matchResult. */
export function MatchScoreInput(props: ObjectInputProps) {
  const value = (props.value ?? {}) as MatchResult;
  const {onChange} = props;

  const patchString = (field: keyof MatchResult, raw: string) =>
    onChange(raw ? set(raw, [field]) : unset([field]));
  const patchScore = (field: keyof MatchResult, raw: string) => {
    const n = clampScore(raw === '' ? undefined : Number(raw));
    onChange(n === undefined ? unset([field]) : set(n, [field]));
  };

  const label = formatMatchLabel(value);

  return (
    <Stack space={3}>
      <Flex gap={2} align="center">
        <TextInput
          aria-label="Home team"
          value={value.home ?? ''}
          placeholder="Home team"
          onChange={(e) => patchString('home', e.currentTarget.value)}
        />
        <TextInput
          aria-label="Home team score"
          style={{width: 56, textAlign: 'center'}}
          value={value.homeScore?.toString() ?? ''}
          inputMode="numeric"
          onChange={(e) => patchScore('homeScore', e.currentTarget.value)}
        />
        <Text size={2}>–</Text>
        <TextInput
          aria-label="Away team score"
          style={{width: 56, textAlign: 'center'}}
          value={value.awayScore?.toString() ?? ''}
          inputMode="numeric"
          onChange={(e) => patchScore('awayScore', e.currentTarget.value)}
        />
        <TextInput
          aria-label="Away team"
          value={value.away ?? ''}
          placeholder="Away team"
          onChange={(e) => patchString('away', e.currentTarget.value)}
        />
      </Flex>
      <TextInput
        aria-label="Competition"
        value={value.competition ?? ''}
        placeholder="Competition"
        onChange={(e) => patchString('competition', e.currentTarget.value)}
      />
      {label && (
        <Card padding={2} tone="primary" radius={2}>
          <Text size={1} muted>{label}</Text>
        </Card>
      )}
    </Stack>
  );
}
