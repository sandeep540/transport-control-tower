# SupplyChain IQ --- Proof-of-Concept Implementation Roadmap

**Document purpose:** Customer-facing implementation roadmap for
pitching SupplyChain IQ as a configurable proof of concept (POC).

**Planning structure:** MVP → Phase 1 → Phase 2\
**Product concept:** A supply chain intelligence platform that connects
operational and external data, identifies emerging disruption risks,
quantifies business exposure, and supports better decisions.

------------------------------------------------------------------------

## 1. Executive Summary

SupplyChain IQ is a cross-system supply chain intelligence POC. It is
designed to demonstrate how data from ERP, TMS/TPMS, WMS, supplier
systems, enterprise data platforms, and external intelligence sources
can be brought together to provide:

1.  **Visibility:** A unified view of suppliers, purchase orders,
    shipments, inventory, and network operations.
2.  **Intelligence:** Early identification of disruptions, shipment
    delays, supplier risk, inventory exposure, and downstream
    dependencies.
3.  **Decision Support:** Decision-ready options for mitigation, route
    alternatives, and operational response.

The roadmap is deliberately structured as three progressive releases.
Each release is independently demonstrable to prospective customers. The
implementation is a POC: data connectors, models, workflows, dashboards,
and integrations can use synthetic data, customer-provided extracts,
sandbox APIs, or selected live endpoints depending on the pitch and
available access.

### Release summary

  ------------------------------------------------------------------------
  Release           Primary objective Scope             Demonstrable
                                                        outcome
  ----------------- ----------------- ----------------- ------------------
  **MVP**           Establish         Core              Demonstrate how an
                    connected         integrations,     external or
                    visibility and    overview,         operational event
                    initial risk      shipments, order  can be correlated
                    detection         tracking, risk    with a shipment
                                      register,         and surfaced as an
                                      disruption        early warning
                                      predictions,      
                                      alerts            

  **Phase 1**       Quantify          Network map,      Demonstrate which
                    operational and   supplier          suppliers,
                    business impact   directory and     shipments,
                                      intelligence,     inventory
                                      inventory         positions,
                                      intelligence,     warehouses,
                                      dependency        production orders,
                                      mapping, model    or customer orders
                                      performance,      may be affected
                                      reports           

  **Phase 2**       Support decisions Mitigation        Demonstrate
                    and optimization  center, route     options,
                                      optimization,     trade-offs,
                                      demand            recommendations,
                                      forecasting, AI   and
                                      assistant,        natural-language
                                      settings and      exploration of
                                      advanced          governed supply
                                      administration    chain data
  ------------------------------------------------------------------------

> **POC positioning:** These are proposed capability increments, not
> production delivery commitments. Scope, data availability,
> customer-specific integrations, model performance, and workflow depth
> should be agreed for each customer engagement.

------------------------------------------------------------------------

## 2. Product Framework: Three Intelligence Layers

  ------------------------------------------------------------------------
  Layer             Business question Purpose           Representative
                                                        capabilities
  ----------------- ----------------- ----------------- ------------------
  **Layer 1 ---     What is happening Bring operational Executive
  Visibility**      across my supply  data into a       Overview,
                    chain?            common view and   Shipments, Order
                                      expose current    Tracking,
                                      status,           Suppliers, Network
                                      milestones,       Map, Data
                                      exceptions, and   Integrations
                                      data freshness.   

  **Layer 2 ---     What is likely to Detect patterns   Risk Management,
  Intelligence**    happen, and what  and disruption    Supplier Risk
                    will be impacted? exposure,         Intelligence,
                                      estimate delay    Inventory
                                      and shortage      Intelligence,
                                      risk, and connect Dependency
                                      operational       Mapping,
                                      events to         Disruption
                                      business          Predictions,
                                      dependencies.     Demand
                                                        Forecasting, Model
                                                        Performance

  **Layer 3 ---     What should the   Compare response  Mitigation Center,
  Decision          business do about options,          Route
  Support**         it?               understand        Optimization, AI
                                      trade-offs, and   Assistant,
                                      support           recommendations,
                                      operational       decision history
                                      decisions.        
  ------------------------------------------------------------------------

The layers are complementary. Visibility provides the trusted
operational context; Intelligence interprets that context; Decision
Support uses the resulting evidence to help users evaluate actions.

------------------------------------------------------------------------

## 3. Implementation Principles for a Multi-Customer POC

1.  **Reusable product core:** Build common platform capabilities once;
    configure customer-specific source mappings, business rules,
    terminology, and sample scenarios.
2.  **Demo-ready data:** Support synthetic datasets and
    customer-provided sample extracts so a demonstration does not depend
    on production credentials.
3.  **Progressive integration:** Begin with file-based or sandbox
    integrations where necessary; demonstrate API/event integration
    where customer access permits.
4.  **Evidence-led predictions:** Clearly label synthetic or
    illustrative predictions. Capture prediction timestamps, model/rule
    version, input features, and actual outcomes where available.
5.  **Read-only by default:** The POC reads from customer systems and
    presents analysis. Do not write back to ERP, TMS, WMS, or supplier
    systems unless explicitly included in a separately approved scope.
6.  **Explainability:** Show why a shipment or supplier is considered at
    risk, including the contributing operational and external signals.
7.  **Configurable, not customer-hardcoded:** Keep thresholds, mappings,
    risk weights, alert rules, and customer labels configurable wherever
    practical.
8.  **POC security boundary:** Use approved sample data, masked data, or
    synthetic data. Define access, retention, and handling rules with
    each prospect.

------------------------------------------------------------------------

## 4. MVP --- Connected Visibility and Initial Risk Detection

### 4.1 MVP objective

Demonstrate a complete, understandable scenario:

**Operational and external data → shipment/event correlation →
delay-risk assessment → dashboard visibility → alert.**

The MVP should prove that SupplyChain IQ can unify the minimum
operational context and surface a potentially disruptive shipment before
the issue becomes a missed delivery.

### 4.2 MVP module scope

  -----------------------------------------------------------------------------------------------------------------------------
            \# Wireframe section Layer          MVP implementation     Required data             Potential     Customer value /
                                                                                                 source        advantage
  ------------ ----------------- -------------- ---------------------- ------------------------- ------------- ----------------
             1 **Overview**      Visibility     Executive KPI cards;   Supplier count; PO count; ERP,          Provides a
                                                active and delayed     shipment count; shipment  TMS/TPMS,     single starting
                                                shipments; critical    status; planned and       platform      point for supply
                                                risks; shipment status revised ETA; latest risk  analytics     chain health and
                                                summary; risk trend;   score; alert count.                     exceptions;
                                                recent alerts; basic                                           reduces manual
                                                performance charts.                                            report
                                                                                                               consolidation.

             2 **Shipments**     Visibility     Searchable shipment    Shipment header; shipment TMS/TPMS, ERP Consolidates
                                                register with shipment legs or route; carrier;                 shipment
                                                ID, carrier, mode,     transport mode;                         visibility
                                                origin, destination,   origin/destination;                     across
                                                current status,        milestones;                             operational
                                                planned ETA, latest    planned/actual dates;                   sources and
                                                ETA, and risk          tracking events; linked                 makes at-risk
                                                indicator; shipment    PO references.                          shipments easy
                                                detail view.                                                   to identify.

             3 **Order           Visibility     PO-level tracking      PO header and lines;      ERP,          Connects
               Tracking**                       view; milestone        supplier; promised        TMS/TPMS, WMS procurement
                                                timeline; linked       delivery date;                          commitments with
                                                shipment; supplier;    shipment-to-PO/line                     physical
                                                expected delivery;     mapping; shipment                       shipment
                                                latest status;         milestones; goods                       progress and
                                                warehouse receipt      receipt.                                receiving
                                                status where                                                   status.
                                                available.                                                     

             4 **Risk            Intelligence   Risk register for      Shipment status and ETA   ERP,          Prioritizes
               Management**                     suppliers and          changes; promised         TMS/TPMS,     attention by
                                                shipments; severity    delivery dates;           external      risk and
                                                bands; risk score;     historical delay          data, risk    potential impact
                                                reason codes; risk     indicators if available;  engine        rather than
                                                category; basic risk   external event exposure;                relying only on
                                                trend and drill-down.  risk scoring outputs.                   a late-status
                                                                                                               flag.

             5 **Disruption      Intelligence   Baseline delay-risk    Historical planned vs     TMS/TPMS,     Demonstrates
               Predictions**                    prediction or          actual delivery; shipment ERP, external early warning
                                                rules-based score;     events; route, mode,      APIs/files,   and gives teams
                                                estimated ETA          carrier, supplier;        analytics     time to
                                                deviation;             external weather or       engine        investigate
                                                probability/severity   disruption signals;                     before a
                                                band; contributing     event-to-route/location                 shipment is
                                                signals and timestamp. relationship.                           formally late.
                                                Clearly distinguish                                            
                                                prediction from actual                                         
                                                status.                                                        

             6 **Alerts &        Decision       Configurable demo      Risk score/probability;   Platform      Directs users to
               Notifications**   Support        rules for high delay   ETA change; shipment      event and     exceptions
                                                probability, critical  status; alert thresholds; analytics     requiring
                                                risk, material ETA     user/owner; notification  layer         attention and
                                                change, and            configuration.                          demonstrates an
                                                missing/stale data;                                            operational
                                                alert list with                                                response loop.
                                                severity, timestamp,                                           
                                                and acknowledgement                                            
                                                state.                                                         

             7 **Data            Foundation     Source registry;       Source configuration;     ERP,          Makes the data
               Integrations**    across layers  source status; last    connection/sync status;   TMS/TPMS,     foundation
                                                sync; record counts;   extraction timestamps;    WMS, external visible and
                                                ingestion failures;    source record IDs; error  providers,    demonstrates how
                                                basic data freshness   logs; data quality        customer      the platform
                                                indicators. Initial    checks.                   files         connects
                                                ERP, TMS/TPMS, WMS and                                         fragmented
                                                external event feeds                                           systems.
                                                can be file, API, or                                           
                                                sandbox based.                                                 
  -----------------------------------------------------------------------------------------------------------------------------

### 4.3 MVP data scope

  -----------------------------------------------------------------------------
  Data domain       Minimum POC data  Key fields /            Notes
                    objects           relationships           
  ----------------- ----------------- ----------------------- -----------------
  ERP / Procurement Purchase orders,  PO ID, line ID,         A PO header alone
                    PO lines,         supplier ID, item/SKU,  is not enough for
                    supplier          quantity, order date,   shipment quantity
                    reference         promised delivery date, and item-level
                                      destination             impact.

  TMS / TPMS        Shipments,        Shipment ID, carrier,   Shipment events
                    shipment legs,    mode, origin,           should be
                    shipment events   destination, planned    time-stamped and
                                      ETA, latest ETA, actual retained as
                                      delivery, event         history.
                                      code/time/location      

  WMS               Basic inventory   SKU, facility, on-hand  For MVP, a
                    snapshot and/or   quantity, available     summary snapshot
                    goods receipt     quantity, receipt       is sufficient if
                                      quantity/date           inventory
                                                              intelligence is
                                                              deferred.

  Supplier master   Supplier          Supplier ID, name,      A stable supplier
                    reference         country/region,         key is needed
                                      location                across ERP and
                                                              TMS.

  External          Selected          Event ID, event type,   Start with one or
  intelligence      disruption events location/coordinates,   two practical
                                      severity, start/end     feeds; avoid
                                      time, source, update    broad
                                      time                    data-provider
                                                              integration in
                                                              the first demo.

  Platform          Risk assessments, Entity ID, risk score,  Persist snapshots
  analytics         predictions,      probability, expected   to support
                    alerts            delay, reason/features, historical
                                      model/rule version,     comparison and
                                      generated timestamp     explainability.
  -----------------------------------------------------------------------------

### 4.4 MVP demonstration scenario

1.  Load a sample PO and its supplier from ERP data.
2.  Load the associated shipment and tracking milestones from TMS/TPMS.
3.  Ingest an external disruption event, such as severe weather or port
    congestion.
4.  Correlate the event to a shipment based on route, location, and
    relevant time window.
5.  Calculate a baseline risk score or delay prediction.
6.  Show the shipment in the Overview, Shipments, and Risk Management
    sections.
7.  Generate an alert when the configured threshold is crossed.
8.  Show the reason for the alert and the latest data timestamp.

### 4.5 MVP acceptance / demo criteria

-   The same supplier, PO, PO line, and shipment can be linked using
    stable identifiers or documented mapping logic.
-   Shipment status and ETA are visible with source and last-updated
    timestamp.
-   A sample disruption event can be associated with a potentially
    exposed shipment.
-   Risk output includes a score/band, timestamp, and reason; it is not
    presented as an unexplained black box.
-   Alerts can be generated from configured thresholds.
-   Synthetic data and illustrative metrics are clearly labelled.
-   A user can complete the demonstration without access to customer
    production systems.

### 4.6 Explicit MVP exclusions

-   No automated procurement or shipment changes.
-   No production-grade route optimization.
-   No automated alternate supplier selection.
-   No full inventory depletion or demand forecasting engine.
-   No full supply-chain graph across every production and
    customer-order dependency.
-   No claim of predictive model accuracy without representative
    historical data and validation.
-   No assumption that every customer has the same ERP/TMS/WMS products
    or data structures.

------------------------------------------------------------------------

## 5. Phase 1 --- Network, Supplier, Inventory and Business Impact Intelligence

### 5.1 Phase 1 objective

Move from identifying a potentially risky shipment to answering:

**Which suppliers, facilities, inventory positions, production
commitments, and customer orders may be affected?**

Phase 1 enriches the operational picture and adds the relationships
needed to quantify exposure.

### 5.2 Phase 1 module scope

  -----------------------------------------------------------------------------------------------------------------------------------
            \# Wireframe        Layer          Phase 1 implementation  Required data                 Potential      Customer value /
               section                                                                               source         advantage
  ------------ ---------------- -------------- ----------------------- ----------------------------- -------------- -----------------
             8 **Network Map**  Visibility     Interactive network map Supplier/facility             Supplier       Makes geographic
                                               of suppliers,           coordinates; warehouse        master, ERP,   concentration and
                                               warehouses, shipment    locations; shipment           TMS/TPMS, WMS, disruption
                                               origins/destinations,   origin/destination; route/leg external feeds exposure easier
                                               routes, and disruption  geometry or location                         to understand.
                                               locations; filters by   sequence; disruption                         
                                               node type and risk.     coordinates.                                 

             9 **Suppliers**    Visibility     Supplier directory with Supplier master; supplier     ERP, SRM,      Creates a
                                               location, status,       IDs; locations; historical    supplier       consistent
                                               lead-time summary,      POs; planned and actual       portal,        supplier view and
                                               order/shipment counts,  delivery dates; active order  TMS/TPMS       provides the base
                                               and performance         count.                                       for
                                               indicators.                                                          supplier-level
                                                                                                                    intelligence.

            10 **Supplier Risk  Intelligence   Supplier reliability    Supplier master; historical   ERP, TMS/TPMS, Highlights
               Intelligence**                  profile; historical     PO and shipment performance;  SRM/supplier   supplier
                                               on-time delivery; delay lead-time history; external   portal,        vulnerabilities
                                               frequency; lead-time    event geography;              external       and concentration
                                               variability; exposure   supplier-specific operational intelligence   risks before they
                                               to relevant external    indicators where available.                  cascade into
                                               events; risk trend.                                                  shipment and
                                                                                                                    inventory
                                                                                                                    problems.

            11 **Inventory      Intelligence   Inventory coverage;     SKU/facility inventory        WMS, ERP,      Translates
               Intelligence**                  stock versus forecast   snapshots; on-hand,           demand         shipment risk
                                               or consumption; inbound allocated, available,         planning, POS  into inventory
                                               supply; safety-stock    inbound;                      where relevant exposure and
                                               status; projected       consumption/sales/forecast;                  gives planners
                                               depletion date;         safety stock; replenishment                  time to respond.
                                               potential shortage      lead time.                                   
                                               list.                                                                

            12 **Dependency     Intelligence   Trace relationships     PO-to-shipment allocation;    ERP, TMS/TPMS, Quantifies
               Mapping**                       from supplier → PO/PO   shipment items/quantities;    WMS,           downstream
                                               line → shipment →       goods receipts; SKU/facility  planning/OMS   exposure and
                                               facility →              inventory; BOM/component                     helps distinguish
                                               inventory/SKU →         usage; production orders;                    a logistics issue
                                               production order and/or customer orders and                          from a material
                                               customer order where    allocations.                                 business risk.
                                               data exists. Show                                                    
                                               affected entities and                                                
                                               quantities.                                                          

            13 **Model          Intelligence   Model/rule registry;    Prediction snapshots; actual  Platform       Builds confidence
               Performance**                   version; prediction     delivery outcomes; model/rule analytics and  through
                                               history; actual outcome version; input feature        source history transparent model
                                               comparison; basic       snapshot; training/evaluation                evaluation and
                                               precision, recall, F1   dataset metadata.                            helps identify
                                               and ETA error metrics                                                when prediction
                                               where labels exist;                                                  quality is
                                               drift indicators as a                                                insufficient.
                                               later enhancement.                                                   

            14 **Reports**      Decision       Historical shipment     Historical PO/shipment/event  ERP, TMS/TPMS, Supports
                                Support        performance, delay      snapshots; supplier           platform       weekly/monthly
                                               trends, supplier        performance; prediction and   analytics      operating reviews
                                               performance, disruption risk history; reporting                      and
                                               frequency, risk trends, dimensions and time periods.                 evidence-based
                                               and basic prediction                                                 conversations
                                               outcome reports.                                                     with customers
                                                                                                                    and internal
                                                                                                                    teams.
  -----------------------------------------------------------------------------------------------------------------------------------

### 5.3 Phase 1 data expansion

  -----------------------------------------------------------------------
  Data domain             Additional objects      Why needed
  ----------------------- ----------------------- -----------------------
  Supplier / vendor       Supplier sites,         Supplier-level
                          capabilities, lead-time reliability and
                          history, performance    exposure analysis.
                          scorecards, capacity    
                          indicators where        
                          available               

  ERP / procurement       Production orders,      Connects incoming
                          BOM/component           supply to production
                          relationships, customer and customer
                          orders, PO line         commitments.
                          quantities and changes  

  WMS                     Inventory by SKU and    Calculates inventory
                          facility, allocations,  coverage and shortage
                          reservations, inbound   exposure.
                          ASNs, goods receipts,   
                          movements, safety stock 

  TMS / TPMS              Shipment items,         Supports route and
                          detailed legs, route    shipment-level exposure
                          milestones, historical  analysis.
                          transit times,          
                          exception codes         

  Planning / POS          Demand forecast,        Supports projected
                          sales/consumption       inventory depletion and
                          history, replenishment  demand context.
                          parameters              

  External intelligence   Port congestion,        Enriches supplier and
                          customs events,         route risk context.
                          geopolitical exposure,  
                          severe weather          
                          history/forecast        

  Model governance        Prediction snapshots,   Enables measurement of
                          actual outcomes, model  predictive performance.
                          versions, feature       
                          definitions             
  -----------------------------------------------------------------------

### 5.4 Phase 1 demonstration scenario

1.  Select a supplier with a high-risk shipment.
2.  Show the supplier's historical delivery performance and external
    exposure.
3.  Identify the shipment's affected SKU and destination facility.
4.  Compare available inventory, inbound quantity, and expected
    consumption.
5.  Estimate inventory coverage and potential depletion date.
6.  Trace affected production orders or customer orders where the
    necessary relationships are available.
7.  Display the network map and the dependency chain.
8.  Review historical prediction outcomes and model performance.

### 5.5 Phase 1 acceptance / demo criteria

-   Supplier, shipment, facility, and SKU identities are reconciled.
-   Inventory metrics show the as-of timestamp and the definition of
    available stock.
-   Dependency mapping displays only relationships supported by source
    data.
-   Quantity calculations avoid double counting across PO lines,
    shipments, and receipts.
-   Predictions and actual outcomes can be compared for records with
    known delivery outcomes.
-   Reports can be filtered by time, supplier, facility, shipment
    status, and risk category.
-   Missing customer data is explicitly identified rather than silently
    inferred.

### 5.6 Important data-model considerations

-   Support many-to-many relationships between shipments and PO lines;
    one shipment can contain multiple PO lines and one PO line can be
    split across shipments.
-   Preserve shipment legs and event history instead of overwriting the
    latest status.
-   Keep inventory snapshots at a defined SKU/facility/time grain.
-   Distinguish on-hand, allocated, available, inbound, and projected
    inventory.
-   Use explicit relationship tables for shipment-to-PO-line,
    shipment-to-disruption, and item-to-facility relationships.
-   When calculating dashboard totals, aggregate PO quantities, shipment
    quantities, and receipt quantities at their correct grains before
    joining. Otherwise, one-to-many joins can inflate totals.
-   Store prediction and risk snapshots independently with generated
    timestamps and model/rule versions.

------------------------------------------------------------------------

## 6. Phase 2 --- Decision Support, Optimization and Conversational Intelligence

### 6.1 Phase 2 objective

Move from understanding business exposure to evaluating possible
responses:

**What can we do, what will it cost, what service impact will it have,
and why is one option preferable?**

Phase 2 introduces decision-support capabilities. For a POC,
recommendations should be advisory and explainable. Any approval or
execution in enterprise systems should remain outside scope unless
explicitly agreed.

### 6.2 Phase 2 module scope

  ------------------------------------------------------------------------------------------------------------------------------------
            \# Wireframe        Layer           Phase 2             Required data         Potential source         Customer value /
               section                          implementation                                                     advantage
  ------------ ---------------- --------------- ------------------- --------------------- ------------------------ -------------------
            15 **Mitigation     Decision        Disruption case     Risk/prediction       ERP, WMS, planning,      Helps users
               Center**         Support         view; affected      output; inventory and supplier portal,         evaluate options
                                                entities;           demand exposure;      TMS/TPMS, platform       such as expedite,
                                                alternative         alternate             analytics                alternate sourcing,
                                                actions; compare    supplier/site                                  inventory
                                                cost, time, risk    availability;                                  reallocation, or
                                                and service         capacity; lead time;                           waiting---with
                                                implications;       MOQ; unit/freight                              explicit
                                                recommendation      cost; priority;                                trade-offs.
                                                rationale;          action history.                                
                                                approve/reject demo                                                
                                                workflow and                                                       
                                                decision history.                                                  

            16 **Route          Decision        Compare feasible    Origin/destination;   TMS/TPMS, carrier feeds, Helps balance
               Optimization**   Support         routes by ETA,      feasible lanes;       freight rate sources,    delivery speed,
                                                cost, mode,         transit times;        external intelligence    freight cost, and
                                                disruption exposure schedules; carrier                             disruption risk
                                                and constraints;    capacity; freight                              rather than
                                                show recommended    rates; port/customs                            focusing on one
                                                route with          constraints; route                             metric.
                                                rationale.          risk; service                                  
                                                                    deadlines.                                     

            17 **Demand         Intelligence    Historical versus   Sales/consumption     POS, OMS, ERP, demand    Adds demand context
               Forecasting**                    forecast demand;    history; customer     planning                 to supply risk and
                                                forecast by         orders; promotions;                            helps demonstrate
                                                SKU/location/time   seasonality;                                   how demand changes
                                                bucket; confidence  product/location                               can amplify
                                                or error            hierarchy; forecast                            shortage exposure.
                                                indicators; demand  history; inventory                             
                                                change scenarios.   and replenishment                              
                                                                    context.                                       

            18 **AI Assistant** Decision        Natural-language    Governed access to    SupplyChain IQ APIs and  Makes cross-system
                                Support         questions grounded  canonical entities,   semantic/data layer      analysis easier to
                                                in platform data;   metrics, prediction                            explore and reduces
                                                source-linked       outputs, dependency                            time spent
                                                answers; summaries  relationships, source                          navigating reports
                                                of affected         lineage, business                              and dashboards.
                                                shipments, supplier glossary,                                      
                                                risk, inventory     permissions.                                   
                                                exposure, and                                                      
                                                available                                                          
                                                mitigation options.                                                

            19 **Settings**     Cross-cutting   POC configuration   User/role data; alert Platform                 Demonstrates
                                platform        for user            rules; customer       identity/configuration   configurability and
                                capability      preferences, alert  configuration;        layer                    supports
                                                thresholds, roles,  notification                                   customer-specific
                                                notification        preferences; audit                             POC experiences.
                                                preferences, and    records.                                       
                                                customer-specific                                                  
                                                configuration.                                                     
                                                Advanced                                                           
                                                administration can                                                 
                                                be demonstrated as                                                 
                                                appropriate.                                                       
  ------------------------------------------------------------------------------------------------------------------------------------

### 6.3 Phase 2 data expansion

  -----------------------------------------------------------------------
  Data domain             Additional objects      Why needed
  ----------------------- ----------------------- -----------------------
  Supplier alternatives   Alternate suppliers,    Evaluate alternate
                          approved source lists,  sourcing options.
                          site capability,        
                          available capacity,     
                          MOQ, lead time, unit    
                          cost                    

  Inventory / planning    Transfer constraints,   Evaluate reallocation
                          allocation rules,       and replenishment
                          replenishment lead      actions.
                          time, service           
                          priorities              

  Transportation          Feasible lanes, carrier Compare route
                          schedules, capacity,    alternatives and
                          rates, cut-off times,   expedite choices.
                          mode constraints        

  Demand                  Sales history, forecast Understand the demand
                          versions, promotions,   side of business
                          seasonality, customer   impact.
                          demand signals          

  Finance / commercial    Freight premium,        Compare financial
                          expedite cost, unit     trade-offs. Use
                          margin or value,        customer-approved
                          penalty/shortage cost   assumptions where
                          assumptions             actual costs are
                                                  unavailable.

  Knowledge / semantics   Business glossary,      Ground AI Assistant
                          metric definitions,     answers in consistent
                          entity relationships,   business definitions.
                          access permissions,     
                          source lineage          

  Workflow                Decision owner,         Record advisory
                          approval status, action decisions and assess
                          timestamps, rationale,  mitigation
                          outcome                 effectiveness.
  -----------------------------------------------------------------------

### 6.4 Phase 2 demonstration scenario

1.  Start with a high-risk shipment and affected SKU/facility.
2.  Show projected inventory depletion and downstream order exposure.
3.  Present possible responses: wait and monitor, expedite, reallocate
    inventory, or source from an alternate supplier.
4.  Compare options using customer-approved or illustrative cost,
    lead-time, capacity, and service assumptions.
5.  Explain the recommended option and its trade-offs.
6.  Record a demo approval/rejection and rationale without writing to
    source ERP/TMS/WMS.
7.  Ask the AI Assistant to summarize the disruption, affected orders,
    and options using the same governed data.

### 6.5 Phase 2 acceptance / demo criteria

-   Each mitigation option shows its assumptions and data dependencies.
-   Cost, lead-time, and service comparisons are traceable to source
    data or clearly labelled assumptions.
-   Recommendations explain why an option is preferred and what could
    invalidate it.
-   Route alternatives are constrained to feasible routes and available
    capacity where those data are supplied.
-   AI Assistant responses use governed platform data and distinguish
    facts from estimates.
-   Decision history is retained for the POC demonstration.
-   No source-system write-back or operational execution occurs unless
    separately authorized and scoped.

------------------------------------------------------------------------

## 7. Cross-Release Data and Integration Strategy

### 7.1 Source-system coverage

  -----------------------------------------------------------------------
  Source system /   MVP               Phase 1           Phase 2
  data provider                                         
  ----------------- ----------------- ----------------- -----------------
  ERP / SAP         PO, PO lines,     Production        Alternative
                    supplier          orders, BOM,      sourcing inputs,
                    references,       customer orders,  cost and
                    promised dates    procurement       commercial
                                      history           assumptions

  TMS / TPMS        Shipment,         Shipment items,   Carrier capacity,
                    carrier, route,   detailed legs,    rates, schedules,
                    ETA, status,      historical        feasible route
                    milestones        transit and event alternatives
                                      performance       

  WMS               Basic stock       Inventory by      Reallocation
                    snapshot and/or   SKU/facility,     constraints and
                    goods receipt     allocations,      transfer options
                                      movements,        
                                      inbound and       
                                      safety stock      

  Supplier portal / Supplier          Supplier          Alternate
  SRM               reference if      performance,      supplier/site
                    available         lead-time and     availability,
                                      capacity          MOQ, lead time,
                                      indicators        commercial data

  Demand planning / Optional basic    Forecasts and     Demand
  POS / OMS         demand context    consumption       forecasting and
                                      history for       scenario analysis
                                      inventory         
                                      exposure          

  External          Selected weather  Port congestion,  Route-specific
  intelligence      and disruption    customs,          risk and forecast
                    feeds             geopolitical and  signals
                                      richer event      
                                      history           

  Enterprise data   Optional file/API Broader           Shared enterprise
  lake / warehouse  extracts          historical and    analytics and
                                      curated datasets  semantic access
                                                        where available
  -----------------------------------------------------------------------

### 7.2 Integration patterns for a POC

  -----------------------------------------------------------------------
  Pattern                 Suitable use            POC approach
  ----------------------- ----------------------- -----------------------
  File ingestion          Fast onboarding when    Provide customer data
  (CSV/Excel/JSON)        API access is           templates and mapping
                          unavailable             rules; validate files
                                                  and log rejected
                                                  records.

  REST API                Master data and         Use sandbox endpoints
                          operational snapshots   or mocked APIs; capture
                                                  extraction time and
                                                  source identifiers.

  Event/webhook feed      Shipment status and     Simulate events or
                          milestone changes       connect to a permitted
                                                  test endpoint; retain
                                                  event history.

  Data lake / warehouse   Historical records and  Use agreed extracts or
  extract                 large datasets          a read-only connection;
                                                  avoid copying
                                                  unnecessary sensitive
                                                  data.

  External APIs           Weather, port,          Start with a small set
                          geopolitical or other   of relevant feeds;
                          disruption context      retain source, event
                                                  time, location and
                                                  update time.
  -----------------------------------------------------------------------

### 7.3 Canonical data entities

The following entities are a useful common model across customer POCs.
The exact source mapping will vary by customer.

  ----------------------------------------------------------------------------------
  Entity                  Purpose                 Important relationships
  ----------------------- ----------------------- ----------------------------------
  Supplier                Common supplier         Supplier → PO; Supplier →
                          identity and attributes shipment; Supplier → supplier risk

  Product / SKU           Item or material        SKU → PO line; SKU → inventory;
                          identity                SKU → demand; SKU → production/BOM

  Facility                Supplier site, port,    Facility → inventory; Facility →
                          warehouse or            shipment leg; Facility →
                          distribution facility   disruption exposure

  Purchase Order          Procurement commitment  PO → PO lines; PO line ↔ shipment

  Shipment                Transportation          Shipment ↔ PO lines; Shipment →
                          execution object        legs; Shipment → events

  Shipment Leg            Segment of a shipment   Leg → origin/destination; Leg →
                          journey                 carrier/mode; Leg → events

  Shipment Event          Time-stamped tracking   Event → shipment/leg; Event ↔
                          or exception event      disruption

  Inventory Snapshot      Stock position at a     SKU + facility + timestamp
                          point in time           

  Disruption Event        External or operational Event ↔
                          disruption              location/route/supplier/shipment

  Prediction Snapshot     Time-stamped model/rule Prediction →
                          output                  shipment/supplier/SKU; prediction
                                                  → model version

  Risk Assessment         Risk score and          Risk → assessed entity; risk →
                          explanation at a point  contributing evidence
                          in time                 

  Dependency Relationship Explicit business       Shipment → PO line → SKU →
                          relationship between    facility → production/customer
                          entities                order

  Mitigation Case         Decision-support case   Case → risk; case → affected
                                                  entities; case → options and
                                                  decisions
  ----------------------------------------------------------------------------------

------------------------------------------------------------------------

## 8. Recommended Technical Architecture for the POC

The architecture should be simple enough to deploy repeatedly for
customer demonstrations, but structured so that components can evolve
independently.

  -----------------------------------------------------------------------
  Architecture component  POC responsibility      Suggested
                                                  implementation options
  ----------------------- ----------------------- -----------------------
  Source adapters         Read sample files,      Python connectors; REST
                          sandbox APIs, event     clients; scheduled file
                          feeds, or approved      ingestion
                          customer extracts       

  Ingestion and           Validate, standardize,  Python ETL; schema
  transformation          map identifiers,        validation; idempotent
                          deduplicate, and retain loads
                          source lineage          

  Data store              Store source-aligned,   PostgreSQL for initial
                          canonical, and          POC
                          analytics data          

  Data organization       Separate raw inputs,    Bronze / Silver / Gold
                          standardized entities,  logical layers; can be
                          and analytics outputs   schemas or folders

  Analytics services      Correlation, risk       Python services;
                          scoring, ETA deviation, transparent rules and
                          inventory exposure and  baseline ML models
                          dependency calculations 

  API layer               Expose dashboard and    FastAPI or equivalent
                          analytics data through  
                          controlled endpoints    

  User interface          Read-only dashboard,    React or equivalent
                          filters, tables,        
                          charts, map and         
                          drill-downs             

  AI layer                Natural-language access LLM with tool/API
                          to governed analytics   access and retrieval
                          and business            over approved platform
                          definitions             context

  Deployment              Repeatable local or     Docker Compose
                          hosted POC deployment   initially;
                                                  customer-specific
                                                  hosting later

  Observability           Logs, sync status,      Structured application
                          errors, freshness and   logs and basic health
                          prediction run history  endpoints
  -----------------------------------------------------------------------

### Suggested POC data flow

``` text
ERP / SAP       TMS / TPMS       WMS       Supplier Data       External APIs
    \               |             |              |                  /
     \--------------+-------------+--------------+-----------------/
                                  |
                         Source Ingestion
                                  |
                    Validation / Standardization
                                  |
                      Canonical Supply Chain Model
                                  |
                         PostgreSQL Data Store
                                  |
                  +---------------+----------------+
                  |                                |
           Intelligence Services             API Layer
      Risk / ETA / Correlation / Impact             |
                  |                                |
                  +----------------+---------------+
                                   |
                            React Dashboard
                                   |
                    Visibility / Intelligence /
                         Decision Support
```

### Architecture guardrails

-   Keep source-system identifiers and source timestamps alongside
    normalized identifiers.
-   Make ingestion repeatable and idempotent; rerunning a file or API
    extraction should not create duplicate business records.
-   Preserve event and prediction history.
-   Separate observed facts, calculated metrics, model predictions, and
    illustrative assumptions.
-   Do not make a dashboard query multiply quantities through
    unaggregated one-to-many joins.
-   Expose data freshness and missing-data indicators in the UI.
-   Use a common API/data contract so customer-specific source adapters
    do not require customer-specific dashboard rewrites.

------------------------------------------------------------------------

## 9. Customer POC Configuration Model

A multi-customer pitch requires a reusable product demonstration, not a
separate hardcoded application for every prospect.

  -----------------------------------------------------------------------
  Configuration area      Reusable platform       Customer-specific input
                          capability              
  ----------------------- ----------------------- -----------------------
  Business vocabulary     Canonical supplier,     Customer naming, codes
                          SKU, PO, shipment,      and hierarchy mappings
                          facility and inventory  
                          concepts                

  Source mapping          Configurable ingestion  ERP/TMS/WMS extracts,
                          and field mapping       API fields, identifiers

  Risk thresholds         Configurable scoring    Customer risk tolerance
                          and alert rules         and escalation
                                                  thresholds

  Network model           Common facility, route  Customer supplier
                          and supplier            sites, warehouses,
                          relationships           lanes and geography

  KPI definitions         Reusable metric         Customer-specific KPI
                          framework               definitions and targets

  Disruption taxonomy     Common event categories Relevant event types
                                                  and materiality
                                                  thresholds

  Demo dataset            Synthetic data          Customer-relevant
                          generator and scenario  product categories,
                          templates               lanes, geographies and
                                                  suppliers

  Branding and access     Reusable UI shell and   Customer branding, user
                          role model              roles and demo
                                                  permissions
  -----------------------------------------------------------------------

**Recommended pitch approach:** Maintain one common demo environment
with several configurable industry scenarios---for example, apparel,
consumer electronics, food/CPG, or general merchandise. Change the
dataset and business vocabulary, not the underlying product
architecture.

------------------------------------------------------------------------

## 10. POC Success Measures

These are suggested demonstration measures. They are not guaranteed
outcomes. Establish a baseline and agree the measurement method with
each customer.

  -------------------------------------------------------------------------------------
  Capability              Suggested POC measure   How to demonstrate
  ----------------------- ----------------------- -------------------------------------
  Data integration        Source coverage,        Show source status, sync timestamp,
                          successful ingestion    record counts and error handling
                          rate, data freshness    

  Shipment visibility     Share of sample         Compare source records with unified
                          shipments linked to     shipment view
                          PO/supplier and latest  
                          status                  

  Disruption correlation  Number/share of         Show event-to-route/location/time
                          relevant sample         correlation and evidence
                          shipments linked to an  
                          event                   

  Delay prediction        Precision/recall or ETA Back-test against actual delivery
                          error where labelled    outcomes
                          historical data exists  

  Supplier intelligence   Availability of         Compare supplier profiles using a
                          historical lead-time    consistent time window
                          and on-time delivery    
                          indicators              

  Inventory exposure      Ability to calculate    Trace inventory snapshot,
                          stock coverage and      demand/consumption and inbound supply
                          potential depletion for 
                          selected SKUs           

  Dependency mapping      Number of affected      Walk the
                          downstream entities     PO-line-to-SKU-to-facility-to-order
                          traceable from a        relationships
                          selected shipment       

  Decision support        Completeness and        Compare options with explicit cost,
                          explainability of       lead-time and service assumptions
                          option comparisons      

  User productivity       Time to answer agreed   Compare manual baseline process with
                          supply chain questions  the POC workflow
  -------------------------------------------------------------------------------------

### POC measurement cautions

-   Do not claim model accuracy from synthetic data.
-   Do not claim cost savings unless actual cost baselines and realized
    outcomes are available.
-   Do not label a shipment "at risk" solely because an external event
    exists; show the correlation logic and relevant exposure.
-   Do not calculate stockout dates without demand/consumption
    assumptions and a dated inventory position.
-   Do not claim a mitigation is feasible without capacity, lead-time,
    commercial and operational constraint data.

------------------------------------------------------------------------

## 11. Dependencies, Risks and Mitigations

  -----------------------------------------------------------------------
  Dependency / risk       Why it matters          Recommended POC
                                                  treatment
  ----------------------- ----------------------- -----------------------
  No historical actual    Delay models cannot be  Use transparent
  delivery data           credibly trained or     rules/baseline
                          evaluated               estimates; label as
                                                  illustrative; request
                                                  historical shipment
                                                  outcomes for validation

  Inconsistent supplier,  Cross-system            Create mapping tables
  SKU, PO and shipment    correlation becomes     and data-quality
  identifiers             unreliable              checks; expose
                                                  unmatched records

  Shipment-to-PO          Cannot reliably connect Request shipment
  relationship            logistics execution to  allocation data or
  unavailable             procurement commitments create a clearly
                                                  labelled sample mapping

  Inventory data          Inventory exposure and  Show inventory as-of
  unavailable or stale    shortage predictions    time; defer depletion
                          may be misleading       analysis or use an
                                                  agreed sample snapshot

  No BOM/customer-order   Cannot calculate        Demonstrate only
  dependencies            production/customer     supported links; treat
                          impact                  broader dependency
                                                  mapping as Phase 1
                                                  data-dependent

  External feed coverage  Event correlation may   Start with selected
  is limited              miss relevant           geography/event
                          disruptions             categories and show
                                                  source coverage

  Cost/capacity data      Mitigation              Use customer-approved
  unavailable             recommendations cannot  assumptions or
                          be ranked credibly      demonstrate qualitative
                                                  option comparison

  Customer API access     Integration schedule    Use file-based extracts
  delayed                 may be blocked          and sandbox/mock
                                                  connectors for the
                                                  pitch

  Different customer      Connector effort can    Keep a canonical model
  system landscapes       expand rapidly          and isolate
                                                  customer-specific
                                                  adapters

  Sensitive customer data POC data handling may   Prefer synthetic/masked
                          block engagement        data, least-privilege
                                                  access, agreed
                                                  retention and deletion
                                                  controls
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 12. Suggested Delivery Sequence

The sequence below is an indicative POC work plan, not a fixed duration
commitment. Actual timing depends on source access, data quality, and
customer-specific requirements.

  -------------------------------------------------------------------------------------
  Workstream        MVP               Phase 1                         Phase 2
  ----------------- ----------------- ------------------------------- -----------------
  Discovery and     Select one        Expand impact use cases and     Select decision
  scenario          high-value        required entity relationships   scenarios and
  definition        disruption                                        optimization
                    scenario and                                      objectives
                    define KPIs                                       

  Data access       Obtain sample     Obtain inventory, supplier      Obtain capacity,
                    ERP, TMS/TPMS,    history, BOM/order and demand   cost, rates,
                    WMS and external  context                         alternatives and
                    data                                              workflow data

  Data model        Implement         Add SKU/facility inventory,     Add mitigation
                    supplier, PO, PO  production/customer             cases, options,
                    line, shipment,   dependencies and history        decisions, route
                    leg, event, basic                                 alternatives and
                    facility and                                      semantic
                    risk/prediction                                   definitions
                    entities                                          

  Backend /         Ingestion,        Supplier/inventory/dependency   Optimization,
  analytics         correlation,      analytics, model performance,   recommendation
                    baseline risk,    reporting                       and AI service
                    ETA deviation,                                    integration
                    alerts                                            

  Frontend          Overview,         Network map, supplier views,    Mitigation, route
                    shipment          inventory, dependencies, model  optimization,
                    register, order   performance, reports            demand
                    tracking, risk,                                   forecasting, AI
                    predictions,                                      assistant,
                    alerts,                                           settings
                    integrations                                      

  Validation        Validate entity   Validate quantities, dependency Validate
                    links, freshness  links and historical model      assumptions,
                    and scenario      outcomes                        feasibility,
                    walkthrough                                       explainability
                                                                      and decision
                                                                      workflow

  Customer          Show early        Show downstream impact across   Show response
  demonstration     warning from      inventory and orders            options and
                    event to shipment                                 conversational
                    alert                                             decision support
  -------------------------------------------------------------------------------------

------------------------------------------------------------------------

## 13. Recommended Pitch Narrative

Use the three releases to tell a business progression, not simply a
feature-list story.

### MVP: See the risk earlier

"SupplyChain IQ connects the operational supply chain data you already
have and overlays relevant disruption signals. It gives teams one view
of shipments and purchase orders, identifies exposed shipments,
estimates delay risk, and surfaces alerts before exceptions become
surprises."

### Phase 1: Understand what the risk means

"Once a disruption is detected, SupplyChain IQ connects the supplier,
shipment, SKU, inventory, facility, and downstream order context. Teams
can understand what is exposed, how much inventory cover remains, and
which commitments may be affected."

### Phase 2: Decide what to do next

"SupplyChain IQ then helps compare response options---such as
expediting, alternate sourcing, inventory reallocation, or route
changes---using cost, timing, capacity, and service considerations.
Users can explore the evidence through dashboards and a governed AI
assistant."

### Overall positioning

**From fragmented supply chain visibility to predictive risk
intelligence and informed operational decisions.**

------------------------------------------------------------------------

## 14. Scope Checklist for Each Customer Engagement

Before committing to a customer-specific POC, confirm:

-   [ ] One priority business scenario and target user group.
-   [ ] Source systems in scope: ERP, TMS/TPMS, WMS, supplier portal,
    planning, OMS, data lake.
-   [ ] Sample data availability and data owner for each source.
-   [ ] Historical period and volume available for shipment performance
    validation.
-   [ ] Stable keys or mapping approach for supplier, PO, PO line,
    shipment, SKU and facility.
-   [ ] Shipment-to-PO-line allocation availability.
-   [ ] Inventory snapshot grain, definitions and refresh frequency.
-   [ ] External disruption data sources and geographic coverage.
-   [ ] Whether production orders, BOM and customer orders are available
    for impact mapping.
-   [ ] Whether capacity, freight, MOQ and cost data are available for
    decision support.
-   [ ] POC hosting, security, access, data retention and deletion
    expectations.
-   [ ] Which outputs are illustrative, rules-based, model-generated or
    validated against actual outcomes.
-   [ ] Agreed demo success measures and acceptance criteria.

------------------------------------------------------------------------

## 15. Final Recommendation

For a multi-customer POC, lead with a strong MVP that can be configured
quickly and demonstrated consistently. Do not attempt to make every
module deep in the first release.

The strongest proof point is an end-to-end chain:

**A disruption occurs → SupplyChain IQ identifies exposed shipments →
predicts potential delay → shows the linked PO and supplier → raises an
alert → later phases quantify inventory and customer impact → decision
support compares response options.**

This story is relevant across retail, apparel, footwear, consumer
electronics, food/CPG, and other supply-chain-intensive industries. The
canonical platform remains reusable; customer-specific data, KPIs, risk
thresholds, scenarios, and terminology provide the tailoring.

**The product differentiator is not another dashboard. It is the ability
to connect disruption signals to operational exposure and business
decisions across fragmented enterprise systems.**
