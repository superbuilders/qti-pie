ALTER ROLE :"qti_queries__author_app" CONNECTION LIMIT 200;

ALTER ROLE :"qti_queries__uploader_app" CONNECTION LIMIT 200;

REVOKE ALL ON DOMAIN "qti"."__param_packages_package_7wuhnwttlx" FROM PUBLIC;
