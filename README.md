# PaisaPilot — Fresh Starter

A clean Spring Boot + Maven + H2 + HTML/CSS/JavaScript expense tracker. The transaction form is permanently displayed on the page (no modal).

## Requirements
- IntelliJ IDEA
- JDK 26 installed (the project was designed to run on the same JDK setup used previously)
- Maven (IntelliJ can import Maven from `pom.xml`)

## Open and run in IntelliJ
1. Extract this ZIP to a new folder. Do not extract over the old project.
2. IntelliJ → **File → Open** → select this project's `pom.xml` (or its folder) and import as a Maven project.
3. Set **File → Project Structure → Project SDK** to your installed JDK 26.
4. In **Settings → Build, Execution, Deployment → Build Tools → Maven → Runner**, select the Project JDK / JDK 26.
5. Reload Maven, then run `src/main/java/com/paisapilot/PaisaPilotApplication.java`.
6. Open `http://localhost:8080`.

The Maven compiler target remains Java 17 (`<java.version>17</java.version>`) for compatible bytecode. Do not change it to 26 just because the installed runtime is JDK 26.

## Features
- Add income and expense transactions using an inline form.
- View transactions and live totals for balance, income, and expenses.
- Delete a transaction.
- H2 file database at `./data/paisapilot` and console at `http://localhost:8080/h2-console`.

## Important database note
This fresh starter creates its own `data` folder beside the project when first run. It does not include or modify your previous project's database. Keep the old project and its `data` folder as a backup until you have confirmed the new project works and decided whether to migrate data.

## API
- `GET /api/transactions`
- `POST /api/transactions` — JSON fields: `description`, `amount`, `type` (`INCOME` or `EXPENSE`), `category`, `date` (`YYYY-MM-DD`)
- `DELETE /api/transactions/{id}`

## Compatibility note
This package uses the Spring Boot 3.3.5 version from the previously working setup. The archive structure is checked, but a full Maven build and runtime test have not been performed in this environment. If Maven reports a dependency or JDK compatibility error, share the exact error text.
