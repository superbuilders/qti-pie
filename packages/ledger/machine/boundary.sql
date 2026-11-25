-- The machine's boundary to grizzle's queries: one single of a value crosses as a cell, p3.qti_value, the ledger's
-- QtiValue (`#ledger/scalars.ts`): grizzle's typed sum over pantry's BaseType roster, its tag the single's base type and
-- its arm the single's fields, so no heading and no conversion is one base type's. A cell is read into the machine's
-- single by single_of and written from one by cell_of, the two conversions every entry point shares (item response
-- processing, template processing, test outcome processing, admission and marks). A file's filename is a field of its
-- arm, as its digest and content type are: a file value is all three (QTI 3.0.1 §8.14).

-- A cell as the machine's single, its base the cell's tag: each arm through the leaf constructor that holds the single to
-- its base type (machine-leaves.sql's s_text, s_int, s_float, s_bool, s_pair, s_dpair, s_point and s_file).
create function p3.single_of(v p3.qti_value) returns p3.single language sql immutable as $$
  select case (v).tag
    when ${QtiValue.code("boolean")} then s_bool(b => (v).${QtiValue.attribute("boolean", "value")})
    when ${QtiValue.code("directedPair")} then s_dpair(a => (v).${QtiValue.attribute("directedPair", "source")}, b => (v).${QtiValue.attribute("directedPair", "target")})
    when ${QtiValue.code("duration")} then s_float(base => 'duration', f => (v).${QtiValue.attribute("duration", "value")})
    when ${QtiValue.code("file")} then s_file(content_type => (v).${QtiValue.attribute("file", "type")}, digest => (v).${QtiValue.attribute("file", "digest")}, filename => (v).${QtiValue.attribute("file", "name")})
    when ${QtiValue.code("float")} then s_float(base => 'float', f => (v).${QtiValue.attribute("float", "value")})
    when ${QtiValue.code("identifier")} then s_text(base => 'identifier', t => (v).${QtiValue.attribute("identifier", "value")})
    when ${QtiValue.code("integer")} then s_int(n => (v).${QtiValue.attribute("integer", "value")})
    when ${QtiValue.code("pair")} then s_pair(a => (v).${QtiValue.attribute("pair", "least")}, b => (v).${QtiValue.attribute("pair", "greatest")})
    when ${QtiValue.code("point")} then s_point(x => (v).${QtiValue.attribute("point", "x")}, y => (v).${QtiValue.attribute("point", "y")})
    when ${QtiValue.code("string")} then s_text(base => 'string', t => (v).${QtiValue.attribute("string", "value")})
    when ${QtiValue.code("uri")} then s_text(base => 'uri', t => (v).${QtiValue.attribute("uri", "value")})
  end
$$;

-- A single as a cell, its tag the single's base and its arm the single's fields (machine-types.sql's p3.single: a
-- text's t, an integer's n, a float's or a duration's f, a boolean's b, a pair's least t and greatest u, a directed
-- pair's source t and target u, a point's x n and y m, a file's digest d, content type u and filename w); a record's
-- field single is its value, its field read apart.
create function p3.cell_of(s p3.single) returns p3.qti_value language sql immutable as $$
  select case (s).base
    when 'boolean' then ${QtiValue.of("boolean", { value: "(s).b" })}
    when 'directedPair' then ${QtiValue.of("directedPair", { source: "(s).t", target: "(s).u" })}
    when 'duration' then ${QtiValue.of("duration", { value: "(s).f" })}
    when 'file' then ${QtiValue.of("file", { digest: "(s).d", name: "(s).w", type: "(s).u" })}
    when 'float' then ${QtiValue.of("float", { value: "(s).f" })}
    when 'identifier' then ${QtiValue.of("identifier", { value: "(s).t" })}
    when 'integer' then ${QtiValue.of("integer", { value: "(s).n" })}
    when 'pair' then ${QtiValue.of("pair", { greatest: "(s).u", least: "(s).t" })}
    when 'point' then ${QtiValue.of("point", { x: "(s).n", y: "(s).m" })}
    when 'string' then ${QtiValue.of("string", { value: "(s).t" })}
    when 'uri' then ${QtiValue.of("uri", { value: "(s).t" })}
  end
$$;

-- The machine's boundary from grizzle's queries: what a fused statement passes in as an item's variables, with `holds`
-- first, which of the attempt's values a row is: its value now (`value`), its correct response in force (`correct`) or
-- its default in force (`default`). A declared variable is its in_var row, whatever it holds, so a variable with no
-- single is NULL; its base type is its own heading, which a record lacks (Table 5.115.3). One single at a place, one
-- field of a name, each a cell: values_of fills them from the statement's doc_* rows, keyed so.
create type p3.in_var as (card text collate pg_catalog.pg_c_utf8, holds text collate pg_catalog.pg_c_utf8, identifier text collate pg_catalog.pg_c_utf8);
create type p3.in_base as (base text collate pg_catalog.pg_c_utf8, identifier text collate pg_catalog.pg_c_utf8);
create type p3.in_placed as (holds text collate pg_catalog.pg_c_utf8, identifier text collate pg_catalog.pg_c_utf8, place integer, value p3.qti_value);
create type p3.in_fielded as (field text collate pg_catalog.pg_c_utf8, holds text collate pg_catalog.pg_c_utf8, identifier text collate pg_catalog.pg_c_utf8, value p3.qti_value);
-- An item's variables, flat: each base, each single at its place, each record field, each variable given.
create type p3.in_values as (bases p3.in_base[], fields p3.in_fielded[], placed p3.in_placed[], vars p3.in_var[]);

-- An item's variables of one holds, as the machine's variables: each declared one with its singles in place order, a
-- record's each named by its field, in field order.
create function p3.vars_in(h text, i p3.in_values) returns setof p3.var language sql immutable as $$
  select (select b.base from unnest(i.bases) b where b.identifier = d.identifier), d.card, d.identifier,
    case when d.card = 'record'
      then array(select s_field(s => single_of(v => f.value), field => f.field) from unnest(i.fields) f where f.holds = h and f.identifier = d.identifier order by f.field)
      else array(select single_of(v => p.value) from unnest(i.placed) p where p.holds = h and p.identifier = d.identifier order by p.place) end
  from unnest(i.vars) d where d.holds = h
$$;
