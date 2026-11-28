export const scenarios = [
  {
    id: 'campus', title: 'Campus SaaS migration', short: 'Higher education', tools: 'Ellucian Ethos · React · API integration',
    brief: 'Move a campus workflow into a SaaS environment while preserving the data contract between the integration, service, and extension.',
    experience: 'Inspired by Sreehitha’s work on Ethos integrations, Ellucian extensions, and React interfaces at Oakland Community College. This scenario uses fictional release artifacts.',
    steps: [
      ['contract', 'Agree on the data contract', 'Integration', 'planning', [], 'Document the expected payload and required fields.', 'Restore the previous contract version.'],
      ['feed', 'Validate the Ethos feed', 'Integration', 'build', ['contract'], 'Confirm the sample event can be parsed and required fields are present.', 'Pause the new feed and replay queued records after recovery.'],
      ['ui', 'Build the React extension', 'Frontend', 'build', ['contract'], 'Check that the extension can render test fixtures and handle empty responses.', 'Switch the extension back to its previous configuration.'],
      ['service', 'Connect the backend service', 'Backend', 'build', ['feed'], 'Verify the service consumes a test event and exposes the agreed response.', 'Route requests back to the previous service version.'],
      ['test', 'Verify the end-to-end workflow', 'QA', 'verify', ['service', 'ui'], 'Run success, missing-data, and unavailable-service cases.', 'Keep the previous workflow enabled while defects are investigated.'],
      ['release', 'Enable the new workflow', 'Release', 'rollout', ['test'], 'Verify the rollout checks and monitor the first cohort.', 'Disable the new workflow and restore the previous route.'],
    ],
  },
  {
    id: 'mortgage', title: 'Mortgage platform modernization', short: 'Mortgage technology', tools: 'ASP.NET Core · SQL Server · Azure DevOps',
    brief: 'Replace a fee workflow with a new API, coordinate the schema migration, and leave a clear path back if the release fails.',
    experience: 'Inspired by Sreehitha’s Fee Template modernization work at United Wholesale Mortgage. The tasks and rollout decisions here are illustrative.',
    steps: [
      ['contract', 'Define the fee API contract', 'Backend', 'planning', [], 'Agree on fee inputs and outputs and capture compatibility cases.', 'Restore the previous API contract.'],
      ['schema', 'Validate the SQL migration', 'Data', 'build', [], 'Run the migration against representative synthetic data and verify record counts.', 'Restore from the tested database recovery point.'],
      ['api', 'Integrate the .NET service', 'Backend', 'build', ['contract','schema'], 'Compare legacy and new service output on a representative test set.', 'Send requests to the legacy endpoint.'],
      ['ui', 'Connect the fee interface', 'Frontend', 'build', ['contract'], 'Check rendering, validation, and error messages using mock API results.', 'Restore the legacy UI route.'],
      ['test', 'Run integration checks', 'QA', 'verify', ['api','ui'], 'Confirm expected fees and verify fallback before the rollout.', 'Stop rollout while failed scenarios are investigated.'],
      ['release', 'Promote the Azure DevOps release', 'Release', 'rollout', ['test'], 'Verify the approved artifact and compare post-release fee results.', 'Redeploy the last known-good artifact and verify routing.'],
    ],
  },
  {
    id: 'healthcare', title: 'Healthcare feature rollout', short: 'Express Global Solutions', tools: 'Next.js · DatoCMS · GrowthBook',
    brief: 'Take a content-driven feature from CMS configuration through accessibility checks to a staged, reversible release.',
    experience: 'Inspired by Sreehitha’s work at Express Global Solutions for a healthcare client. All feature and rollout details in this scenario are fictional.',
    steps: [
      ['content', 'Approve the content model', 'Content', 'planning', [], 'Confirm required content fields and safe fallback copy.', 'Revert to the prior content model and defaults.'],
      ['api', 'Validate the backend endpoint', 'Backend', 'build', [], 'Verify success and error responses in staging.', 'Route traffic to the previous API version.'],
      ['flag', 'Configure the rollout feature flag', 'Release', 'build', [], 'Verify the default is off and confirm targeting rules in staging.', 'Set the flag to off.'],
      ['ui', 'Integrate the Next.js feature', 'Frontend', 'build', ['content','api'], 'Check content fallback and loading and error states.', 'Restore the previous component configuration.'],
      ['test', 'Verify accessibility and fallback', 'QA', 'verify', ['ui'], 'Test keyboard access and verify the previous route works with the flag off.', 'Hold rollout and return to the previous interface.'],
      ['release', 'Enable a staged cohort', 'Release', 'rollout', ['test','flag'], 'Review cohort behavior and verify the kill switch remains available.', 'Turn off the GrowthBook feature flag and review the affected cohort.'],
    ],
  },
].map(scenario => ({
  ...scenario,
  steps: scenario.steps.map(([id, name, owner, phase, needs, check, undo]) => ({ id, name, owner, phase, needs, check, undo })),
}));
