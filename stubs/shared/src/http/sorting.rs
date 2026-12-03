use laravel::db::{Order, col};
use laravel::prelude::*;
use serde::{Deserialize, Serialize};

/// Which way a table is sorted, from its `direction` query parameter.
#[derive(Clone, Copy, Debug, Default, Deserialize, Serialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum SortDirection {
    #[default]
    Asc,
    Desc,
}

impl SortDirection {
    pub fn order(self, column: &str) -> Order {
        match self {
            Self::Asc => col(column).asc(),
            Self::Desc => col(column).desc(),
        }
    }
}
