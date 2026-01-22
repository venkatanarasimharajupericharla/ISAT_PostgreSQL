using {com.cy.isat as isat} from '../db/isatdb.cds';

service IsatService {
    entity Gamify_Users          as projection on isat.Gamify_Users;
    entity Gamify_Role           as projection on isat.Gamify_Role;
    entity Gamify_UserRoles      as projection on isat.Gamify_UserRoles;
    entity Gamify_KPIS           as projection on isat.Gamify_KPIS;
    entity Gamify_EmpPerformance as projection on isat.Gamify_EmpPerformance;
    entity Gamify_Tasks          as projection on isat.Gamify_Tasks;
    entity aut_usecases          as projection on isat.aut_usecases;
    entity aut_stages            as projection on isat.aut_stages;
    entity aut_relations         as projection on isat.aut_relations;
    entity Tasklists             as projection on isat.Tasklists;
    entity Users                 as projection on isat.Users;
    entity SystemDetails         as projection on isat.SystemDetails;
    entity ReferenceDocuments    as projection on isat.ReferenceDocuments;


    action CreateTasklists(tasks : array of Tasklists) returns { count : Integer}
}
