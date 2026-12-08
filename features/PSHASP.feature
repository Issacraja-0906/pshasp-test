Feature: Submit a Project-Specific Health and Safety Plan to HSES

  @AIAGT-1389
  Scenario: The Project Manager sends a reviewed and approved checklist to HSES
    Given the Project Manager has signed in to PSHASP with Windows authentication
    When the Project Manager creates a checklist with a unique project number
    And completes Part A Project Information and assigns a Safety Professional
    Then PSHASP shows that the project details have been saved

    When the Project Manager uploads the client and additional documents
    And answers all Part B Environmental Review questions
    And submits the checklist to the assigned Safety Professional and signs out
    And the assigned Safety Professional signs in with Windows authentication
    Then the Safety Professional can open the submitted checklist by its project number

    When the Safety Professional selects the applicable documents and forms in Part C
    And completes Part D HASP Information and collects the files
    And saves a document modification request with a comment and an attachment
    And sends the checklist to the Project Manager for approval and signs out
    And the Project Manager signs back in with Windows authentication
    Then the Project Manager can open the same checklist by its project number for approval

    When the Project Manager approves the checklist
    And confirms the transfer of the approved revision using Send to Power Apps
    Then PSHASP confirms that the approved revision was sent to HSES