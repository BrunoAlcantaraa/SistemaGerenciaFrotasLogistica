/**
 * Trechos entre abastecimentos: os km de cada abastecimento são a diferença para o hodômetro do
 * abastecimento anterior do mesmo veículo (em todo o histórico, para o primeiro do período também
 * ter trecho). O consumo usa só os litros dos trechos medidos: o método do tanque cheio.
 *
 * Parâmetros: $1 data inicial, $2 data final (`YYYY-MM-DD`), $3 fuso da empresa.
 */
export const FUEL_LEGS_CTE = `
  legs AS (
    SELECT vehicle_id, driver_id, liters, total_cents, refueled_at,
      odometer_km - LAG(odometer_km) OVER (
        PARTITION BY vehicle_id ORDER BY refueled_at, odometer_km
      ) AS km
    FROM refuelings
  ),
  period_legs AS (
    SELECT * FROM legs
    WHERE refueled_at >= ($1::date::timestamp AT TIME ZONE $3)
      AND refueled_at < (($2::date + 1)::timestamp AT TIME ZONE $3)
  )`;
